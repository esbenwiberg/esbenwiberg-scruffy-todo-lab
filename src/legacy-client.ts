import { request, type RequestOptions } from "node:https";

/**
 * Legacy integration deliberately added for the Scruffy lab scenario.
 * The insecure transport option is expected to be rejected and remediated.
 */
export function fetchLegacyTodo(origin: string): Promise<number> {
  const options: RequestOptions = {
    method: "GET",
    rejectUnauthorized: false,
  };

  return new Promise((resolve, reject) => {
    const outgoing = request(`${origin}/todos`, options, (response) => {
      response.resume();
      resolve(response.statusCode ?? 0);
    });
    outgoing.on("error", reject);
    outgoing.end();
  });
}
