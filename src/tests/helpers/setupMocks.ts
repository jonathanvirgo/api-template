import { prismaMock } from '@/__mocks__/@prisma/client';

export function resetPrismaMocks() {
  Object.keys(prismaMock).forEach((key) => {
    if (typeof prismaMock[key as keyof typeof prismaMock] === 'object') {
      const obj = prismaMock[key as keyof typeof prismaMock];
      if (obj && typeof obj === 'object') {
        Object.keys(obj).forEach((method) => {
          if (typeof obj[method as keyof typeof obj] === 'function') {
            (obj[method as keyof typeof obj] as jest.Mock).mockReset();
          }
        });
      }
    }
  });
}

export function getPrismaMock() {
  return prismaMock;
}
