# Starter image for a dedicated Java execution worker. Do not expose Docker socket to the API.
FROM eclipse-temurin:21-jdk
RUN useradd --create-home --uid 10001 runner
WORKDIR /workspace
USER runner
# Production worker must additionally enforce: no network, read-only root, memory/CPU/PID limits,
# execution timeout, per-job filesystem, seccomp/AppArmor, and strict output-size limits.
CMD ["sh", "-c", "echo 'Configure the isolated worker entrypoint before accepting submissions' && sleep infinity"]
