# Laboratorio React2Shell

Laboratorio educativo para demostracion de vulnerabilidades de ejecucion remota de codigo (RCE) en Server Actions de Next.js.

---

## Descripcion

Este proyecto implementa una aplicacion Next.js intencionalmente vulnerable para fines educativos. Demuestra como el uso inseguro de `eval()` en Server Actions puede permitir la ejecucion de codigo arbitrario desde el cliente.

### Componentes

| Componente | Tecnologia | Puerto |
|------------|------------|--------|
| Aplicacion Web | Next.js 16 + React 19 | 3000 |
| Base de Datos | PostgreSQL 15 | 5432 |

### Vulnerabilidades Demostradas

- Ejecucion de codigo via `eval()` en Server Actions
- Inyeccion de codigo en construccion dinamica de funciones
- Acceso a modulos del sistema (`child_process`, `fs`, `os`)

---

## Requisitos

- Docker Desktop instalado
- Docker Compose v2.x
- 2 GB de RAM disponible

---

## Construccion y Ejecucion

### 1. Clonar o Descargar el Proyecto

```bash
cd nextjs-rce-lab
```

### 2. Construir los Contenedores

```bash
docker-compose build
```

### 3. Iniciar el Laboratorio

```bash
docker-compose up
```

Para ejecutar en segundo plano:

```bash
docker-compose up -d
```

### 4. Verificar Estado

```bash
docker-compose ps
```

Salida esperada:

```
NAME            SERVICE   STATUS    PORTS
rce-lab-app     app       running   0.0.0.0:3000->3000/tcp
rce-lab-db      db        running   0.0.0.0:5432->5432/tcp
```

### 5. Acceder a la Aplicacion

Abrir en el navegador:

```
http://localhost:3000
```

---

## Estructura del Proyecto

```
nextjs-rce-lab/
├── docker-compose.yml      # Orquestacion de contenedores
├── Dockerfile              # Imagen de Next.js
├── .env                    # Variables de entorno
├── init.sql                # Datos iniciales de PostgreSQL
├── package.json            # Dependencias de Node.js
├── lib/
│   └── db.ts               # Conexion a base de datos
├── app/
│   ├── page.tsx            # Interfaz del laboratorio
│   ├── layout.tsx          # Layout principal
│   └── actions/
│       └── products.ts     # Server Actions (vulnerables)
└── docs/
    └── KALI_GUIDE.md       # Guia de pruebas desde Kali Linux
```

---

## Comandos Utiles

### Logs en Tiempo Real

```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs solo de la aplicacion
docker-compose logs -f app

# Ver logs solo de la base de datos
docker-compose logs -f db
```

### Reiniciar Servicios

```bash
# Reiniciar todo
docker-compose restart

# Reiniciar solo la aplicacion
docker-compose restart app
```

### Detener el Laboratorio

```bash
docker-compose down
```

### Detener y Eliminar Volumenes

```bash
docker-compose down -v
```

### Reconstruir desde Cero

```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

---

## Configuracion de Red

### Acceso desde Otra Maquina (Kali Linux)

1. Obtener la IP del host Windows:

```cmd
ipconfig
```

2. Desde Kali, acceder usando la IP:

```bash
curl http://192.168.1.100:3000
```

### Firewall de Windows

Si hay problemas de conectividad, permitir el puerto 3000:

```cmd
netsh advfirewall firewall add rule name="Lab NextJS" dir=in action=allow protocol=tcp localport=3000
```

---

## Pruebas de Vulnerabilidad

### Desde el Navegador

1. Ir a http://localhost:3000
2. En el campo "Debug Endpoint", ingresar:
   - `1+1` (prueba basica)
   - `process.cwd()` (directorio actual)
   - `require("os").hostname()` (nombre del host)

### Desde Terminal

```bash
curl -s "http://localhost:3000" \
  -X POST \
  -H "Content-Type: text/plain;charset=UTF-8" \
  -H "Next-Action: debugQuery" \
  -d '["require(\"os\").hostname()"]'
```

---

## Solucion de Problemas

### Error: Puerto 3000 en uso

```bash
# Verificar que proceso usa el puerto
netstat -ano | findstr :3000

# Detener contenedores existentes
docker-compose down
```

### Error: Conexion a base de datos

```bash
# Verificar que PostgreSQL esta corriendo
docker-compose ps db

# Ver logs de PostgreSQL
docker-compose logs db
```

### Error: Modulos no encontrados

```bash
# Reconstruir la imagen
docker-compose build --no-cache app
```

---

## Documentacion Adicional

- [Guia de Pruebas desde Kali Linux](docs/KALI_GUIDE.md)

---

## Advertencia Legal

Este laboratorio es exclusivamente para fines educativos y de investigacion en seguridad. Solo debe utilizarse en entornos controlados y aislados. El uso indebido de estas tecnicas contra sistemas sin autorizacion es ilegal.

---

## Referencias

- OWASP Code Injection
- CWE-94: Improper Control of Generation of Code
- Next.js Server Actions Documentation
