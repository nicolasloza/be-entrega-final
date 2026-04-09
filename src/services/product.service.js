import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { parseBoolean } from '../utils/parsers.js';

const parseQueryFilter = (query) => {
    if (!query) {
        return {};
    }

    const normalized = String(query).trim();
    const lower = normalized.toLowerCase();

    if (lower === 'available') {
        return { stock: { $gt: 0 } };
    }

    if (lower === 'unavailable') {
        return { stock: { $lte: 0 } };
    }

    if (lower === 'true' || lower === 'false') {
        return { status: lower === 'true' };
    }

    return { category: { $regex: `^${normalized}$`, $options: 'i' } };
};

export const productService = {
    async getPaginatedProducts({ limit = 10, page = 1, sort, query }) {
        const parsedLimit = Math.max(Number(limit) || 10, 1);
        const parsedPage = Math.max(Number(page) || 1, 1);
        const filter = parseQueryFilter(query);
        const sortOption = sort === 'asc' || sort === 'desc' ? { price: sort === 'asc' ? 1 : -1 } : null;

        const totalDocs = await Product.countDocuments(filter);
        const totalPages = Math.max(Math.ceil(totalDocs / parsedLimit), 1);
        const safePage = Math.min(parsedPage, totalPages);
        const skip = (safePage - 1) * parsedLimit;

        const queryBuilder = Product.find(filter).skip(skip).limit(parsedLimit);
        if (sortOption) {
            queryBuilder.sort(sortOption);
        }

        const docs = await queryBuilder.lean();

        return {
            docs,
            totalPages,
            page: safePage,
            hasPrevPage: safePage > 1,
            hasNextPage: safePage < totalPages,
            prevPage: safePage > 1 ? safePage - 1 : null,
            nextPage: safePage < totalPages ? safePage + 1 : null
        };
    },

    async getById(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return null;
        }
        return Product.findById(id).lean();
    },

    async create(payload) {
        const doc = await Product.create({
            title: payload.title,
            description: payload.description,
            code: payload.code,
            price: Number(payload.price),
            status: payload.status === undefined ? true : parseBoolean(payload.status),
            stock: Number(payload.stock),
            category: payload.category,
            thumbnails: Array.isArray(payload.thumbnails) ? payload.thumbnails : []
        });
        return doc.toObject();
    },

    async update(id, updates) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return null;
        }

        const payload = { ...updates };
        delete payload._id;
        delete payload.id;

        if (payload.price !== undefined) {
            payload.price = Number(payload.price);
        }
        if (payload.stock !== undefined) {
            payload.stock = Number(payload.stock);
        }
        if (payload.status !== undefined) {
            payload.status = parseBoolean(payload.status);
        }
        if (payload.thumbnails !== undefined && !Array.isArray(payload.thumbnails)) {
            payload.thumbnails = [];
        }

        return Product.findByIdAndUpdate(id, payload, { new: true, runValidators: true }).lean();
    },

    async remove(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return false;
        }
        const deleted = await Product.findByIdAndDelete(id).lean();
        return Boolean(deleted);
    }
};
