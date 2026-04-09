import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const cartService = {
    async createCart() {
        const cart = await Cart.create({ products: [] });
        return cart.toObject();
    },

    async getCartById(id, { populate = false } = {}) {
        if (!isValidObjectId(id)) {
            return null;
        }

        const query = Cart.findById(id);
        if (populate) {
            query.populate('products.product');
        }
        return query.lean();
    },

    async addProductToCart(cartId, productId, quantity = 1) {
        if (!isValidObjectId(cartId) || !isValidObjectId(productId)) {
            return null;
        }

        const productExists = await Product.exists({ _id: productId });
        if (!productExists) {
            throw new Error('Producto no encontrado');
        }

        const cart = await Cart.findById(cartId);
        if (!cart) {
            return null;
        }

        const qty = Math.max(Number(quantity) || 1, 1);
        const existing = cart.products.find((item) => item.product.toString() === productId);

        if (existing) {
            existing.quantity += qty;
        } else {
            cart.products.push({ product: productId, quantity: qty });
        }

        await cart.save();
        return cart.toObject();
    },

    async removeProductFromCart(cartId, productId) {
        if (!isValidObjectId(cartId) || !isValidObjectId(productId)) {
            return null;
        }

        const cart = await Cart.findById(cartId);
        if (!cart) {
            return null;
        }

        const initialLength = cart.products.length;
        cart.products = cart.products.filter((item) => item.product.toString() !== productId);

        if (cart.products.length === initialLength) {
            throw new Error('Producto no existe en el carrito');
        }

        await cart.save();
        return cart.toObject();
    },

    async replaceCartProducts(cartId, products = []) {
        if (!isValidObjectId(cartId)) {
            return null;
        }

        const cart = await Cart.findById(cartId);
        if (!cart) {
            return null;
        }

        const normalizedProducts = await Promise.all(
            products.map(async (item) => {
                if (!item || !isValidObjectId(item.product)) {
                    throw new Error('Formato de productos invalido');
                }

                const exists = await Product.exists({ _id: item.product });
                if (!exists) {
                    throw new Error(`Producto no encontrado: ${item.product}`);
                }

                const quantity = Math.max(Number(item.quantity) || 1, 1);
                return { product: item.product, quantity };
            })
        );

        cart.products = normalizedProducts;
        await cart.save();
        return cart.toObject();
    },

    async updateProductQuantity(cartId, productId, quantity) {
        if (!isValidObjectId(cartId) || !isValidObjectId(productId)) {
            return null;
        }

        const cart = await Cart.findById(cartId);
        if (!cart) {
            return null;
        }

        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty < 1) {
            throw new Error('La cantidad debe ser un entero mayor o igual a 1');
        }

        const item = cart.products.find((productItem) => productItem.product.toString() === productId);
        if (!item) {
            throw new Error('Producto no existe en el carrito');
        }

        item.quantity = qty;
        await cart.save();
        return cart.toObject();
    },

    async clearCart(cartId) {
        if (!isValidObjectId(cartId)) {
            return null;
        }

        const cart = await Cart.findById(cartId);
        if (!cart) {
            return null;
        }

        cart.products = [];
        await cart.save();
        return cart.toObject();
    }
};
