// The C interpreter's printf asks "is this a Node stream?". Browsers have none, so the answer must be no, not an error.
export class Stream {}
