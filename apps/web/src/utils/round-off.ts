export function roundOff(input: number, decimal = 2) {
  return Math.floor(input * Math.pow(10, decimal)) / Math.pow(10, decimal);
}
