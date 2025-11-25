declare module 'crypto-js'
declare module 'leaflet'
declare module 'uuid'
declare module 'jspdf'

declare namespace NodeJS {
  interface Global {
    window: any
    document: any
  }
}
