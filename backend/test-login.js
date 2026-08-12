async function test() {
    try {
        const loginRes = await fetch('http://localhost:5002/api/v1/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'seller@novacart.com', password: 'seller123' })
        });
        const loginData = await loginRes.json();
        console.log('Login Response:', loginData);

        if (!loginRes.ok) return;

        const token = loginData.token;

        const productRes = await fetch('http://localhost:5002/api/v1/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: 'iQOO Neo 10 5G',
                description: 'Flagship killer with Snapdragon 8 Gen 3',
                price: 41999,
                sku: `IQ-NE010-TC-8128-${Date.now()}`,
                stock: 10,
                categoryId: 'cat-mobiles',
                images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80'],
                isActive: true,
                isApproved: true
            })
        });
        const productData = await productRes.json();
        console.log('Product Creation Response:', productData);
    } catch (err) {
        console.error(err);
    }
}

test();
