import { Router } from 'express';
import { cartService } from '../services/cart.service.js';

export const cartsRouter = Router();

cartsRouter.post('/', async (_req, res) => {
    const cart = await cartService.createCart();
    return res.status(201).json({ status: 'success', payload: cart });
});

cartsRouter.get('/:cid', async (req, res) => {
    const cart = await cartService.getCartById(req.params.cid, { populate: true });
    if (!cart) {
        return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    }
    return res.status(200).json({ status: 'success', payload: cart });
});

cartsRouter.post('/:cid/products/:pid', async (req, res) => {
    try {
        const cart = await cartService.addProductToCart(req.params.cid, req.params.pid, req.body?.quantity);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
        }
        return res.status(200).json({ status: 'success', payload: cart });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

cartsRouter.delete('/:cid/products/:pid', async (req, res) => {
    try {
        const cart = await cartService.removeProductFromCart(req.params.cid, req.params.pid);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
        }
        return res.status(200).json({ status: 'success', payload: cart });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

cartsRouter.put('/:cid', async (req, res) => {
    try {
        const products = Array.isArray(req.body) ? req.body : req.body.products;
        if (!Array.isArray(products)) {
            return res.status(400).json({ status: 'error', error: 'Debes enviar un arreglo de productos' });
        }
        const cart = await cartService.replaceCartProducts(req.params.cid, products);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
        }
        return res.status(200).json({ status: 'success', payload: cart });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

cartsRouter.put('/:cid/products/:pid', async (req, res) => {
    try {
        const cart = await cartService.updateProductQuantity(req.params.cid, req.params.pid, req.body.quantity);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
        }
        return res.status(200).json({ status: 'success', payload: cart });
    } catch (error) {
        return res.status(400).json({ status: 'error', error: error.message });
    }
});

cartsRouter.delete('/:cid', async (req, res) => {
    const cart = await cartService.clearCart(req.params.cid);
    if (!cart) {
        return res.status(404).json({ status: 'error', error: 'Carrito no encontrado' });
    }
    return res.status(200).json({ status: 'success', payload: cart });
});
