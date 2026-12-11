// Wird beim Build aus package.json, Build-Zeitpunkt und Git eingesetzt (siehe next.config.ts)
export const APP_VERSION = `V${process.env.NEXT_PUBLIC_APP_VERSION ?? ''}`
export const APP_BUILD_DATE = process.env.NEXT_PUBLIC_BUILD_DATE ?? ''
export const APP_COMMIT = process.env.NEXT_PUBLIC_COMMIT ?? ''
