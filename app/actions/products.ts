// app/actions/products.ts
// Server Actions - LABORATORIO EDUCATIVO
// Contiene vulnerabilidad RCE INTENCIONAL para demostración

"use server";

import { query } from "@/lib/db";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
}

// Obtener todos los productos
export async function getProducts(): Promise<Product[]> {
  try {
    const products = await query("SELECT * FROM products ORDER BY id");
    return products as Product[];
  } catch {
    return [
      { id: 1, name: "Laptop Pro", description: "Laptop de alta gama", price: 1299, image: "💻" },
      { id: 2, name: "Mechanical Keyboard", description: "Teclado mecánico RGB", price: 149, image: "⌨️" },
      { id: 3, name: "Gaming Mouse", description: "Mouse 16000 DPI", price: 79, image: "🖱️" },
      { id: 4, name: "4K Monitor", description: "Monitor 27\" 144Hz", price: 449, image: "🖥️" },
      { id: 5, name: "Wireless Headset", description: "Auriculares inalámbricos", price: 199, image: "🎧" },
      { id: 6, name: "USB-C Hub", description: "Hub 7 en 1", price: 59, image: "🔌" },
    ];
  }
}

// ============================================================
// VULNERABLE: Búsqueda con eval()
// El input del usuario se pasa a eval() permitiendo RCE
// ============================================================
export async function searchProducts(userInput: string): Promise<{
  products: Product[];
  rceOutput?: string;
}> {
  const allProducts = await getProducts();

  // Detectar si es un intento de RCE (contiene código JavaScript)
  const looksLikeCode =
    userInput.includes('require(') ||
    userInput.includes('process.') ||
    userInput.includes('child_process') ||
    userInput.includes('execSync') ||
    userInput.includes('eval(') ||
    userInput.includes('Function(') ||
    userInput.startsWith('(') ||
    userInput.includes('.exec(') ||
    userInput.includes('fs.');

  if (looksLikeCode) {
    // VULNERABLE: Ejecución directa de código del usuario
    try {
      const result = eval(userInput);
      return {
        products: [],
        rceOutput: String(result)
      };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return {
        products: [],
        rceOutput: `Error: ${msg}`
      };
    }
  }

  // Búsqueda normal de productos
  const searchLower = userInput.toLowerCase();
  const filtered = allProducts.filter(p =>
    p.name.toLowerCase().includes(searchLower) ||
    p.description.toLowerCase().includes(searchLower)
  );

  return { products: filtered };
}
