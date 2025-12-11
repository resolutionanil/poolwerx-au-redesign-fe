import { ENV_BASE64 } from './convertTextToBase64.ts';

/**
 * AstroEnv - A utility class to manage environment variables from a single
 * base64 encoded string.
 *
 * This class is designed to work within the Astro.js framework, correctly
 * handling the distinction between server-side and client-side execution.
 */
export class AstroEnv {
  private static instance: AstroEnv | null = null;
  private readonly allVars: Record<string, string | undefined>;

  /**
   * Initializes the environment variables. This operation is designed to run
   * only on the server.
   * @param {string | undefined} base64String - The base64 encoded string containing the JSON environment variables.
   */
  private constructor() {
    // console.log('Global config ====>', ENV_BASE64);
    if (!ENV_BASE64) {
      console.warn('AstroEnv: ENV_BASE64 is undefined');
      return;
    }

    const base64String = ENV_BASE64;
    this.allVars = {};

    // The decoding logic should only ever run on the server where the
    // base64 string is available and Node.js APIs can be used.
    if (process.env.SSR === 'true' && base64String) {
      try {
        // Use Buffer to decode the base64 string.
        const decodedJson = Buffer.from(base64String, 'base64').toString('utf-8');
        console.log('decodedJson', decodedJson);
        const parsed = JSON.parse(decodedJson);
        console.log('parsed config', parsed);

        if (typeof parsed === 'object' && parsed !== null) {
          this.allVars = parsed;
        } else {
          throw new Error('Decoded environment variables is not a valid object.');
        }
      } catch (error) {
        console.error('Failed to decode or parse base64 environment variables:', error);
        // In case of an error, allVars remains an empty object.
      }
    }
  }

  /** Returns the singleton instance */
  public static getInstance(): AstroEnv {
    if (!AstroEnv.instance) {
      AstroEnv.instance = new AstroEnv();
    }
    return AstroEnv.instance;
  }

  /**
   * Retrieves a specific environment variable by its key.
   * IMPORTANT: This method is intended for server-side use only, as it can
   * access sensitive variables.
   *
   * @param {string} key - The key of the environment variable.
   * @returns {string | undefined} The value of the variable, or undefined if not found.
   */
  public get(key: string): string | undefined {
    if (process.env.SSR === 'false') {
      console.warn(
        `Attempted to access environment variable "${key}" on the client. Use getPublic() on the server and pass the result to client scripts.`
      );
      return undefined;
    }
    return this.allVars[key];
  }

  /**
   * Retrieves all environment variables.
   * This method is strictly for server-side use and will throw an error if called on the client.
   * @returns {Record<string, string | undefined>} An object containing all environment variables.
   */
  public getAll(): Record<string, string | undefined> {
    if (process.env.SSR === 'false') {
      throw new Error('AstroEnv.getAll() cannot be called on the client-side for security reasons.');
    }
    return this.allVars;
  }

  /**
   * Retrieves a filtered object containing only the variables that are safe
   * to expose to the client. In Astro, these are variables prefixed with `PUBLIC_`.
   *
   * This method should be called on the server to prepare a configuration object
   * for client-side scripts.
   *
   * @returns {Record<string, string | undefined>} An object of public variables.
   */
  public getPublic(): Record<string, string | undefined> {
    const publicVars: Record<string, string | undefined> = {};
    for (const key in this.allVars) {
      if (Object.prototype.hasOwnProperty.call(this.allVars, key) && key.startsWith('PUBLIC_')) {
        publicVars[key] = this.allVars[key];
      }
    }
    return publicVars;
  }
}
