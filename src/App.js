import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Typography, Grid, Card, CardContent, Button, TextField, Modal, Box, InputAdornment, CardMedia } from '@mui/material';
import Plot from 'react-plotly.js';

const API_BASE = "https://pedropepe.app.n8n.cloud/webhook/api/products";

const App = () => {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', stock: '', image_url: '' });

  useEffect(() => {
    getProducts();
  }, []);

  // Obtener productos
  const getProducts = async () => {
    try {
      const response = await axios.get(API_BASE);
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Crear nuevo producto
  const createProduct = async () => {
    try {
      await axios.post(API_BASE, formData);
      getProducts(); // Refrescar lista
      setFormData({ name: '', description: '', price: '', stock: '', image_url: '' }); // Limpiar el formulario
    } catch (error) {
      console.error('Error creating product:', error);
    }
  };

  // Actualizar producto
  const updateProduct = async (id) => {
    try {
      await axios.put(`https://pedropepe.app.n8n.cloud/webhook/636b6db8-096b-4d78-8839-dee4257a6bf1/api/products/${id}`, formData);
      getProducts(); // Refrescar lista
      setOpen(false); // Cerrar modal
      setFormData({ name: '', description: '', price: '', stock: '', image_url: '' }); // Limpiar formulario
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  // Eliminar producto
  const deleteProduct = async (id) => {
    try {
      await axios.delete(`https://pedropepe.app.n8n.cloud/webhook/f3ae33ef-b571-4bc4-84fe-51e7039afe54/api/products/${id}`);
      getProducts(); // Refrescar lista
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  // Abrir modal para editar
  const handleOpen = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      image_url: product.image_url,
    });
    setOpen(true);
  };

  // Cerrar modal
  const handleClose = () => {
    setOpen(false);
  };

  // Datos para gráficos
  const chartData = {
    sales: products.map(product => parseFloat(product.price) * product.stock),
    names: products.map(product => product.name),
    stock: products.map(product => product.stock),
  };

  return (
    <Container>
      <Typography variant="h3" gutterBottom>
        E-commerce Dashboard
      </Typography>

      {/* Gráficos */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Ventas Totales
              </Typography>
              <Plot
                data={[{
                  type: 'bar',
                  x: chartData.names,
                  y: chartData.sales,
                  marker: { color: 'green' },
                }]}
                layout={{
                  title: 'Ventas por Producto',
                  xaxis: { title: 'Producto' },
                  yaxis: { title: 'Ventas ($)' },
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Stock de Productos
              </Typography>
              <Plot
                data={[{
                  type: 'pie',
                  labels: chartData.names,
                  values: chartData.stock,
                  marker: { colors: ['#FF0000', '#FF6600', '#FFCC00', '#99CC00', '#00CCFF'] },
                }]}
                layout={{
                  title: 'Distribución de Stock',
                  showlegend: true,
                }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Crear Producto */}
      <Typography variant="h5" gutterBottom>
        Crear Producto
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            label="Nombre"
            variant="outlined"
            fullWidth
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Descripción"
            variant="outlined"
            fullWidth
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Precio"
            variant="outlined"
            fullWidth
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            InputProps={{
              startAdornment: <InputAdornment position="start">$</InputAdornment>,
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Stock"
            variant="outlined"
            fullWidth
            type="number"
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="URL de Imagen"
            variant="outlined"
            fullWidth
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
          />
        </Grid>
        <Grid item xs={12}>
          <Button variant="contained" color="primary" onClick={createProduct}>
            Crear Producto
          </Button>
        </Grid>
      </Grid>

      {/* Mostrar productos */}
      <Typography variant="h5" gutterBottom>
        Productos
      </Typography>
      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} key={product.id}>
            <Card>
              <CardMedia
                component="img"
                alt={product.name}
                image={product.image_url}
                style={{
                  objectFit: 'cover',
                  height: '200px',
                  width: '100%',
                }}
              />
              <CardContent>
                <Typography variant="h6">{product.name}</Typography>
                <Typography variant="body2">{product.description}</Typography>
                <Typography variant="body1">${product.price}</Typography>
                <Typography variant="body2">Stock: {product.stock}</Typography>
                <Button onClick={() => handleOpen(product)}>Editar</Button>
                <Button color="secondary" onClick={() => deleteProduct(product.id)}>Eliminar</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Modal Editar Producto */}
      <Modal open={open} onClose={handleClose}>
        <Box sx={modalStyle}>
          <Typography variant="h5">Editar Producto</Typography>
          <TextField
            label="Nombre"
            variant="outlined"
            fullWidth
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            label="Descripción"
            variant="outlined"
            fullWidth
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <TextField
            label="Precio"
            variant="outlined"
            fullWidth
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          />
          <TextField
            label="Stock"
            variant="outlined"
            fullWidth
            type="number"
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
          />
          <TextField
            label="Imagen URL"
            variant="outlined"
            fullWidth
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
          />
          <Button onClick={() => updateProduct(selectedProduct.id)}>Actualizar Producto</Button>
        </Box>
      </Modal>
    </Container>
  );
};

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  backgroundColor: 'white',
  padding: '20px',
  boxShadow: 24,
  width: '90%', // Ajustado al 90% del ancho de la pantalla
  maxWidth: '600px', // Máximo 600px de ancho
};

export default App;
