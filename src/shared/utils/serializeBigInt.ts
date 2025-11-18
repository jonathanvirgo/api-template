/**
 * Recursively converts BigInt values in an object/array to strings
 * to avoid JSON serialization errors
 */
export function serializeBigInt(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === 'bigint') {
    return obj.toString();
  }

   if (obj instanceof Date) {
      return obj.toISOString();
    }

  if (typeof obj === 'object') {
    if (Array.isArray(obj)) {
      return obj.map(item => serializeBigInt(item));
    } else {
      const result: any = {};
      for (const [key, value] of Object.entries(obj)) {
        result[key] = serializeBigInt(value);
      }
      return result;
    }
  }

  return obj;
}
