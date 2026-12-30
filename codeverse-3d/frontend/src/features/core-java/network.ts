import { choice, jstr, program, textField, walk, type Lesson, type Trace } from './model';

const message = textField('message', 'Message', 'Hello Java', 40);
const imports = 'import java.net.*;\nimport java.io.*;\nimport static java.nio.charset.StandardCharsets.UTF_8;';
const tcp: Lesson['build'] = ({message}) => walk(program(`InetAddress host = InetAddress.getLoopbackAddress();
try (ServerSocket server = new ServerSocket(0, 1, host);
     Socket client = new Socket(host, server.getLocalPort());
     Socket peer = server.accept()) {
    client.getOutputStream().write(${jstr(message)}.getBytes(UTF_8));
    client.shutdownOutput();
    byte[] data = peer.getInputStream().readAllBytes();
    System.out.println(new String(data, UTF_8));
}`, '', imports), message, ['Client', 'TCP', 'Server'],
  ['ServerSocket server', 2, 'Listen on loopback. Port 0 asks the OS for an available port. The diagram uses illustrative port numbers.', ['51000', 'Loopback', '51001']],
  ['Socket client', 0, 'The client sends SYN to request a connection.', ['51000', 'SYN', '51001']],
  ['Socket client', 2, 'The listening host sends SYN-ACK back to the client.', ['51000', 'SYN-ACK', '51001']],
  ['Socket client', 0, 'The client acknowledges with ACK, completing the handshake.', ['51000', 'ACK', '51001']],
  ['server.accept', 2, 'Accept the established connection. The peer socket handles this client.', ['51000', 'Connected', '51001']],
  ['.write(', 0, 'Encode the message as UTF-8 bytes.', ['Send', 'Bytes', 'Ready']],
  ['shutdownOutput', 1, 'Finish writing. TCP delivers bytes in order and signals end of stream.', ['Sent', 'In order', 'Read']],
  ['readAllBytes', 2, 'Read until end of stream and decode the message.', ['Done', 'TCP', 'Received']]);

const udp: Lesson['build'] = ({message}) => walk(program(`InetAddress host = InetAddress.getLoopbackAddress();
try (DatagramSocket receiver = new DatagramSocket(0, host);
     DatagramSocket sender = new DatagramSocket(0, host)) {
    receiver.setSoTimeout(2000);
    byte[] data = ${jstr(message)}.getBytes(UTF_8);
    DatagramPacket packet = new DatagramPacket(
        data, data.length, host, receiver.getLocalPort());
    sender.send(packet);
    DatagramPacket reply = new DatagramPacket(new byte[256], 256);
    receiver.receive(reply);
    System.out.println(new String(reply.getData(), 0, reply.getLength(), UTF_8));
}`, '', imports), message, ['Sender', 'Datagram', 'Receiver'],
  ['receiver =', 2, 'Bind a receiving socket to loopback. The OS assigns a free port.', ['51000', 'UDP', '51001']],
  ['byte[] data', 0, 'Encode this message independently. There is no TCP handshake.'],
  ['packet = new', 1, 'Combine bytes, length, destination address and port in one packet.'],
  ['sender.send', 1, 'Send one independent datagram. Further packets can arrive out of order or be lost.', ['Sent', 'Packet', 'Waiting']],
  ['receiver.receive', 2, 'This trace shows delivery. A timeout in the Java example raises SocketTimeoutException.'],
  ['println', 2, 'Decode only the received length, ignoring unused buffer space.']);

export const network: Lesson[] = [
  {
    section: '5.1', slug: 'sockets', title: 'Sockets, ports and proxies', diagram: 'network',
    theory: 'A socket is a communication endpoint. An IP address identifies a network interface and a port identifies a service endpoint. Ports 0–1023 are the well-known system range, with 0 reserved. A proxy relays requests between client and server.',
    syntax: 'new InetSocketAddress(address, port)', mistake: 'An address alone does not identify the target service. Include the transport protocol and port.',
    practice: 'Change the route. Which endpoint does the client contact first?', fields: [choice('route','Route','Proxy','Direct')],
    build: ({route}) => {
      const proxy = route === 'Proxy';
      const steps: Trace[] = [['getByName', 0, '127.0.0.1 refers to this machine. Construct addresses without opening a connection.', ['127.0.0.1','8080','9000']]];
      if (proxy) steps.push(['relay =', 1, 'The simulated proxy receives the request on port 8080 before forwarding it.']);
      return walk(program(`InetAddress local = InetAddress.getByName("127.0.0.1");
InetSocketAddress server = new InetSocketAddress(local, 9000);
${proxy ? 'InetSocketAddress relay = new InetSocketAddress(local, 8080);' : ''}
InetSocketAddress first = ${proxy ? 'relay' : 'server'};
System.out.println(first.getPort());`, '', 'import java.net.*;'), proxy ? '8080' : '9000', ['Client', proxy ? 'Proxy' : 'Direct', 'Server'],
        ...steps, ['first =', proxy ? 1 : 2, 'Select the first hop. The final service uses port 9000.'], ['println', proxy ? 1 : 2, 'Print the first hop’s port.']);
    },
  },
  {
    section: '5.2', slug: 'addresses', title: 'InetAddress and java.net', diagram: 'network',
    theory: 'java.net includes address and socket classes. SocketAddress describes an endpoint and interfaces such as SocketOption describe configurable options. InetAddress represents an IPv4 or IPv6 address.',
    syntax: 'InetAddress.getByName("127.0.0.1")', mistake: 'A name may resolve to multiple addresses. getAllByName returns the alternatives.',
    practice: 'Which method is a static factory and which runs on the returned instance?',
    build: () => walk(program(`InetAddress host = InetAddress.getByName("127.0.0.1");
System.out.println(host.getHostAddress());
System.out.println(host.isLoopbackAddress());`, '', 'import java.net.*;'), '127.0.0.1\ntrue', ['Factory', 'Address', 'Loopback'],
      ['getByName', 0, 'Use a numeric literal to avoid a DNS lookup.'], ['getHostAddress', 1, 'The instance method formats the address.', ['IPv4','127.0.0.1']],
      ['isLoopback', 2, 'Check whether the address points back to this host.', ['IPv4','127.0.0.1','true']]),
  },
  {
    section: '5.3', slug: 'tcp', title: 'TCP client and server', diagram: 'network', fields: [message], build: tcp,
    theory: 'ServerSocket listens. Socket connects and carries a reliable ordered stream of bytes. accept returns a separate connected socket. Both endpoints here run in one local program.',
    syntax: 'Socket peer = server.accept();', mistake: 'readAllBytes waits for the end of the stream. Close the writing side or use explicit message framing.',
    practice: 'What changes if the client never finishes its output?',
  },
  {
    section: '5.3', slug: 'udp', title: 'UDP and DatagramPacket', diagram: 'network', fields: [message], build: udp,
    theory: 'DatagramSocket sends and receives self-contained DatagramPacket messages. UDP preserves datagram boundaries and provides no delivery or ordering guarantee.',
    syntax: 'sender.send(packet); receiver.receive(reply);', mistake: 'Decode reply.getLength() bytes. The receive buffer can be larger than the message.',
    practice: 'Try sending a second message. Why would an application add sequence numbers?',
  },
  {
    section: '5.4', slug: 'url', title: 'URL and URLConnection',
    theory: 'A URL describes a resource using a protocol, host, optional port, path and query. URLConnection holds request settings. Reading a stream can establish a connection.',
    syntax: 'URL url = URI.create(text).toURL();', mistake: 'Fetching the response body requires a separate operation such as getInputStream().',
    practice: 'Change the resource. Which URL parts stay the same?', fields: [choice('path','Resource','books','courses')],
    build: ({path}) => walk(program(`URL url = URI.create("https://example.org/${path}?id=2").toURL();
URLConnection request = url.openConnection();
request.setConnectTimeout(2000);
System.out.println(url.getProtocol());
System.out.println(url.getHost());
System.out.println(url.getPath());
System.out.println(url.getQuery());`, '', 'import java.net.*;'), 'https\nexample.org\n/' + path + '\nid=2', ['Scheme','Host','Path','Query'],
      ['URI.create', 0, 'Parse the HTTPS URL. The default HTTPS port is 443.', ['https','example.org','/'+path,'id=2']],
      ['openConnection', 1, 'Prepare a request object for example.org. No network request is made.', ['https','example.org','/'+path,'id=2']],
      ['getPath', 2, 'Read the resource path.', ['https','example.org','/'+path,'id=2']], ['getQuery', 3, 'The query follows the question mark.', ['https','example.org','/'+path,'id=2']]),
  },
];
export const networkLabs: Lesson[] = [
  { ...network[2], slug: 'local-tcp', section: '5', title: 'Local TCP messaging', requirements: 'A JDK, loopback sockets and UTF-8 streams.',
    theory: 'Connect a local client to a listening server and print the decoded message.', practice: 'Send a reply through peer.getOutputStream() and read it on the client.' },
  { ...network[3], slug: 'local-udp', section: '5', title: 'UDP messaging demonstration', requirements: 'Two datagram sockets, a payload and a receive buffer.',
    theory: 'Transfer a message as an independent datagram and inspect its received length.', practice: 'Catch a timeout and display a retry prompt.' },
];
