# ms-invoices-pdf

Microservicio stateless para generar facturas PDF en memoria y devolverlas en Base64.

## Ejecución local

Requiere Node.js 18 o superior. Copia `.env.example` a `.env` si necesitas configurar otro puerto y ejecuta:

```bash
npm start
```

El servicio escucha en `http://localhost:4000` por defecto.

## Endpoints

- `GET /health`: comprueba el estado del servicio.
- `POST /api/invoices/generate`: genera una factura PDF.

El cuerpo de la solicitud debe incluir `customerName`, `customerEmail` y un arreglo `items` con al menos un elemento. También acepta `orderNumber`, `subtotal`, `tax`, `total` y `createdAt`. Cada producto puede usar `name` o `productName`, `price` o `unitPrice`, y opcionalmente `quantity` y `subtotal`.

La respuesta incluye `invoiceNumber`, `fileName` y `pdfBase64`. No se utiliza una base de datos ni se escriben archivos PDF a disco.

## Despliegue en Render

Crea un Web Service desde este repositorio con el comando de inicio `npm start`. Render proporciona la variable `PORT`; localmente el valor predeterminado es `4000`.