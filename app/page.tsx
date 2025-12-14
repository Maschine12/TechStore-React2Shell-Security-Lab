// app/page.tsx
// Laboratorio React2Shell - Demo educativa de RCE en Server Actions
"use client";

import { useState, useEffect, useRef } from "react";
import { getProducts, searchProducts, Product } from "./actions/products";

type Tab = "store" | "lab" | "secure";

export default function LabPage() {
  const [activeTab, setActiveTab] = useState<Tab>("store");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [output, setOutput] = useState<string[]>([]);
  const [labInput, setLabInput] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  async function loadProducts() {
    setLoading(true);
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  }

  async function handleSearch() {
    if (!searchTerm.trim()) {
      loadProducts();
      return;
    }
    setLoading(true);
    const result = await searchProducts(searchTerm);
    setProducts(result.products);
    setLoading(false);
  }

  async function executeLabPayload() {
    if (!labInput.trim()) return;
    addOutput(`$ ${labInput}`, "input");

    const result = await searchProducts(labInput);

    if (result.rceOutput) {
      addOutput(result.rceOutput, "success");
    } else {
      addOutput(`Búsqueda normal: ${result.products.length} productos`, "info");
    }
  }

  function addOutput(message: string, type: "info" | "success" | "error" | "input") {
    const timestamp = new Date().toLocaleTimeString("es", { hour12: false });
    setOutput(prev => [...prev, JSON.stringify({ timestamp, message, type })].slice(-100));
  }

  function clearOutput() {
    setOutput([]);
  }

  const payloads = [
    { name: "Directorio actual", payload: 'process.cwd()' },
    { name: "Listar archivos", payload: 'require("child_process").execSync("ls -la").toString()' },
    { name: "Usuario sistema", payload: 'require("os").userInfo().username' },
    { name: "Hostname", payload: 'require("os").hostname()' },
    { name: "Variables ENV", payload: 'Object.keys(process.env).join(", ")' },
    { name: "Leer /etc/passwd", payload: 'require("fs").readFileSync("/etc/passwd", "utf8")' },
    { name: "Database URL", payload: 'process.env.DATABASE_URL' },
    { name: "Ejecutar comando", payload: 'require("child_process").execSync("whoami").toString()' },
  ];

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                <span className="text-xl">🐚</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">TechStore</h1>
                <p className="text-xs text-muted-foreground">React2Shell Security Lab</p>
              </div>
            </div>
            <span className="badge badge-warning text-xs">Educational Only</span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-1">
            {[
              { id: "store", label: "Tienda", icon: "🛒" },
              { id: "lab", label: "Laboratorio", icon: "🔬" },
              { id: "secure", label: "Código Seguro", icon: "🛡️" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* TAB: TIENDA */}
        {activeTab === "store" && (
          <div className="space-y-8">
            {/* Search */}
            <div className="card p-6">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Buscar productos..."
                  className="input flex-1"
                />
                <button onClick={handleSearch} className="btn btn-primary">
                  Buscar
                </button>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <p className="col-span-full text-center text-muted-foreground py-12">
                  Cargando productos...
                </p>
              ) : products.length === 0 ? (
                <p className="col-span-full text-center text-muted-foreground py-12">
                  No hay productos disponibles
                </p>
              ) : (
                products.map((product) => (
                  <div key={product.id} className="card overflow-hidden">
                    <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center text-5xl">
                      {product.image}
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold">{product.name}</h3>
                        <span className="text-primary font-bold">${product.price}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{product.description}</p>
                      <button className="btn btn-secondary w-full mt-4 text-sm">
                        Agregar al carrito
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: LABORATORIO */}
        {activeTab === "lab" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Terminal */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-destructive text-lg">⚠️</span>
                  <h2 className="text-lg font-semibold">Consola RCE</h2>
                  <span className="badge badge-destructive text-xs">VULNERABLE</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  El buscador usa <code>eval()</code> para filtrar productos.
                  El input del usuario se concatena directamente en el código evaluado.
                </p>

                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={labInput}
                    onChange={(e) => setLabInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && executeLabPayload()}
                    placeholder='Ej: process.cwd() o require("os").hostname()'
                    className="input flex-1 font-mono text-sm"
                  />
                  <button onClick={executeLabPayload} className="btn btn-destructive">
                    Ejecutar
                  </button>
                </div>

                {/* Terminal Output */}
                <div className="terminal">
                  <div className="terminal-header">
                    <div className="terminal-dot bg-red-500"></div>
                    <div className="terminal-dot bg-yellow-500"></div>
                    <div className="terminal-dot bg-green-500"></div>
                    <span className="ml-3 text-xs text-muted-foreground font-mono">shell</span>
                    <button onClick={clearOutput} className="ml-auto text-xs text-muted-foreground hover:text-foreground">
                      clear
                    </button>
                  </div>
                  <div ref={outputRef} className="terminal-body min-h-[250px] max-h-[350px]">
                    {output.length === 0 ? (
                      <p className="text-muted-foreground">Esperando payload...</p>
                    ) : (
                      output.map((line, i) => {
                        const parsed = JSON.parse(line);
                        return (
                          <div key={i} className={`font-mono text-sm ${
                            parsed.type === "error" ? "terminal-error" :
                            parsed.type === "success" ? "terminal-line" :
                            parsed.type === "input" ? "terminal-info" :
                            "text-muted-foreground"
                          }`}>
                            <span className="text-muted-foreground text-xs">[{parsed.timestamp}]</span> {parsed.message}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Código Vulnerable */}
              <div className="card p-6 border-destructive/30">
                <h3 className="font-semibold text-destructive mb-3">Código Vulnerable</h3>
                <pre className="text-sm bg-muted/30 p-4 rounded-lg overflow-x-auto">
{`// Server Action - searchProducts()
if (looksLikeCode(userInput)) {
  // VULNERABLE: eval() directo
  const result = eval(userInput);
  return { rceOutput: result };
}`}
                </pre>
                <p className="text-xs text-muted-foreground mt-3">
                  Si el input contiene <code>require(</code>, <code>process.</code>, etc.,
                  se ejecuta directamente con <code>eval()</code>.
                </p>
              </div>
            </div>

            {/* Payloads Sidebar */}
            <div className="space-y-6">
              <div className="card p-4">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <span>⚡</span> Payloads RCE
                </h3>
                <div className="space-y-2">
                  {payloads.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setLabInput(p.payload)}
                      className="w-full text-left p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <span className="text-sm font-medium block mb-1">{p.name}</span>
                      <code className="text-xs text-muted-foreground break-all">
                        {p.payload.length > 35 ? p.payload.slice(0, 35) + "..." : p.payload}
                      </code>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card p-4 bg-primary/5 border-primary/30">
                <h3 className="font-semibold mb-2">Cómo funciona</h3>
                <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Escribes código JavaScript válido</li>
                  <li>El servidor detecta palabras clave</li>
                  <li>Tu código se pasa a <code>eval()</code></li>
                  <li>El resultado se muestra en la terminal</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CÓDIGO SEGURO */}
        {activeTab === "secure" && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="card p-8">
              <h2 className="text-2xl font-bold mb-6">Cómo Prevenir estas Vulnerabilidades</h2>

              {/* RCE Prevention */}
              <section className="mb-8">
                <h3 className="text-lg font-semibold text-destructive mb-4">
                  1. Prevenir RCE (Remote Code Execution)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                    <p className="text-sm font-medium text-red-400 mb-2">❌ Vulnerable</p>
                    <pre className="text-xs overflow-x-auto">
{`// NUNCA hacer esto
const filterFn = eval(
  \`(p) => p.name.includes("\${userInput}")\`
);
products.filter(filterFn);`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <p className="text-sm font-medium text-green-400 mb-2">✓ Seguro</p>
                    <pre className="text-xs overflow-x-auto">
{`// Usar métodos nativos
const filtered = products.filter(p =>
  p.name.toLowerCase()
    .includes(userInput.toLowerCase())
);`}
                    </pre>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Regla:</strong> Nunca usar <code>eval()</code>, <code>Function()</code>,
                    o <code>setTimeout/setInterval</code> con strings que contengan input del usuario.
                  </p>
                </div>
              </section>

              {/* XSS Prevention */}
              <section className="mb-8">
                <h3 className="text-lg font-semibold text-yellow-500 mb-4">
                  2. Prevenir XSS (Cross-Site Scripting)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                    <p className="text-sm font-medium text-red-400 mb-2">❌ Vulnerable</p>
                    <pre className="text-xs overflow-x-auto">
{`// NUNCA hacer esto
<div dangerouslySetInnerHTML={{
  __html: userComment
}} />`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <p className="text-sm font-medium text-green-400 mb-2">✓ Seguro</p>
                    <pre className="text-xs overflow-x-auto">
{`// React escapa automáticamente
<div>{userComment}</div>

// O usar DOMPurify
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(html);`}
                    </pre>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Regla:</strong> Siempre escapar output del usuario.
                    React lo hace por defecto, pero evita <code>dangerouslySetInnerHTML</code>.
                  </p>
                </div>
              </section>

              {/* SQL Injection Prevention */}
              <section>
                <h3 className="text-lg font-semibold text-blue-500 mb-4">
                  3. Prevenir SQL Injection
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                    <p className="text-sm font-medium text-red-400 mb-2">❌ Vulnerable</p>
                    <pre className="text-xs overflow-x-auto">
{`// NUNCA concatenar strings
const sql = \`SELECT * FROM users
  WHERE name = '\${userInput}'\`;
db.query(sql);`}
                    </pre>
                  </div>
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
                    <p className="text-sm font-medium text-green-400 mb-2">✓ Seguro</p>
                    <pre className="text-xs overflow-x-auto">
{`// Usar prepared statements
const sql = 'SELECT * FROM users
  WHERE name = $1';
db.query(sql, [userInput]);`}
                    </pre>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Regla:</strong> Siempre usar prepared statements o queries parametrizadas.
                    Nunca concatenar input del usuario en queries SQL.
                  </p>
                </div>
              </section>
            </div>

            {/* Resources */}
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Recursos Adicionales</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• OWASP Top 10 - owasp.org/Top10</li>
                <li>• Next.js Security - nextjs.org/docs/security</li>
                <li>• Node.js Security Best Practices</li>
                <li>• CWE-94: Code Injection</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <p className="text-center text-xs text-muted-foreground">
            Laboratorio educativo. La vulnerabilidad RCE es intencional para fines de aprendizaje.
          </p>
        </div>
      </footer>
    </div>
  );
}
