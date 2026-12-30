/**
 * Safe integration boundary for the isolated Java execution worker.
 * Do not compile or execute student-submitted code inside this API process.
 * Configure a separate sandbox worker (or a trusted Judge0 deployment) before enabling this route.
 */
export async function createJavaExecution(_sourceCode: string) {
  if (!process.env.JAVA_RUNNER_URL) throw new Error('JAVA_RUNNER_URL is not configured');
  // Intentionally fail closed until the sandbox worker protocol is deployed.
  // The frontend's current lesson uses a deterministic demo trace, not arbitrary code execution.
  throw new Error('Java sandbox worker integration is pending');
}
