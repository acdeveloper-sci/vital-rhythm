// Ownership must also be confirmed against the assigned Amplify environment URL.
export function validOrigin(origin: string) {
  return /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(origin)
    && !/\.(invalid|localhost|local|test|example)$/.test(origin)
    && new URL(origin).origin === origin
}
