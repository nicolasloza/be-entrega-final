const addProductToCart = async ({ cartId, productId, quantity = 1, messageElement }) => {
    if (!cartId) {
        if (messageElement) {
            messageElement.textContent = 'Debes ingresar un cartId';
        }
        return;
    }

    try {
        const response = await fetch(`/api/carts/${cartId}/products/${productId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity })
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'No se pudo agregar el producto');
        }

        if (messageElement) {
            messageElement.textContent = `Producto agregado. Ver carrito: /carts/${cartId}`;
        } else {
            alert(`Producto agregado. Ver carrito en /carts/${cartId}`);
        }
    } catch (error) {
        if (messageElement) {
            messageElement.textContent = error.message;
        } else {
            alert(error.message);
        }
    }
};

const bindListButtons = () => {
    const cartInput = document.getElementById('cartIdInput');
    const buttons = document.querySelectorAll('.addToCartBtn');

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const productId = button.dataset.productId;
            addProductToCart({ cartId: cartInput?.value, productId, quantity: 1 });
        });
    });
};

const bindDetailButton = () => {
    const button = document.getElementById('addFromDetail');
    const cartInput = document.getElementById('detailCartId');
    const quantityInput = document.getElementById('detailQuantity');
    const message = document.getElementById('detailMessage');

    if (!button) {
        return;
    }

    button.addEventListener('click', () => {
        addProductToCart({
            cartId: cartInput?.value,
            productId: button.dataset.productId,
            quantity: quantityInput?.value,
            messageElement: message
        });
    });
};

bindListButtons();
bindDetailButton();
