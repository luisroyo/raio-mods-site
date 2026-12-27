/* =========================
   PRODUCTS - CRUD de Produtos
========================= */

async function sendData(e, msgId) {
    e.preventDefault();
    const form = e.target;
    const url = form.dataset.url;
    const msg = document.getElementById(msgId);

    if (!url) {
        alert('Erro interno: data-url não definido');
        return;
    }

    msg && (msg.innerHTML = '⏳ Processando...', msg.classList.remove('hidden'));

    try {
        const res = await fetch(url, { method: 'POST', body: new FormData(form) });
        const text = await res.text();

        let data;
        try {
            data = JSON.parse(text);
        } catch (e) {
            console.error('JSON Parse Error:', e, 'Text:', text);
            msg && (msg.innerHTML = '❌ Erro na resposta do servidor');
            return;
        }

        if (data.success) {
            msg && (msg.innerHTML = '✅ Sucesso!');
            setTimeout(() => location.reload(), 600);
        } else {
            msg && (msg.innerHTML = '❌ ' + (data.error || 'Erro'));
        }
    } catch (err) {
        console.error('Fetch Error:', err);
        msg && (msg.innerHTML = '❌ Erro: ' + err.message);
    }
}

function setupFormListeners() {
    [
        ['addCatalogForm', 'catalog_message'],
        ['addProductForm', 'message'],
        ['addLinkForm', 'link_message'],
        ['addSubproductForm', 'subproduct_message'],
        ['configForm', 'config_message']
    ].forEach(([id, msg]) => {
        const f = document.getElementById(id);
        f && f.addEventListener('submit', e => sendData(e, msg));
    });

    const editProd = document.getElementById('editProductForm');
    editProd && editProd.addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('edit_id').value;
        editProd.dataset.url = `/painel-mestre/edit/${id}`;
        sendData(e, 'edit_message');
    });

    const editLink = document.getElementById('editLinkForm');
    editLink && editLink.addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('link_edit_id').value;
        editLink.dataset.url = `/painel-mestre/links/edit/${id}`;
        sendData(e, 'link_edit_message');
    });
}

async function deleteProduct(id) {
    if (!confirm('Confirmar exclusão?')) return;
    await fetch(`/painel-mestre/delete/${id}`, { method: 'POST' });
    location.reload();
}

async function duplicateProduct(id, currentName, isCatalog = false) {
    const tipo = isCatalog ? 'catálogo (incluindo todas as opções/subprodutos)' : 'produto';
    const newName = prompt(`Digite o nome para a cópia deste ${tipo}:`, `${currentName} (Cópia)`);
    if (newName === null) return; // Cancelou

    try {
        const res = await fetch(`/painel-mestre/duplicate/${id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ new_name: newName.trim() })
        });
        const data = await res.json();
        if (data.success) {
            location.reload();
        } else {
            alert(data.error || 'Erro ao duplicar.');
        }
    } catch (err) {
        alert('Erro de conexão ao tentar duplicar.');
    }
}

// Copia para a área de transferência o link do Mercado Pago (caso configurado no produto).
// Se não houver link do Mercado Pago, usa o link da página de pagamento da loja como fallback.
function copyPaymentLink(productId, mpUrl) {
    const url = mpUrl && mpUrl.trim()
        ? mpUrl.trim()
        : `${window.location.origin}/pagamento?product_id=${productId}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url)
            .then(() => alert('Link de pagamento copiado:\n' + url))
            .catch(() => alert('Não foi possível copiar automaticamente. Link:\n' + url));
    } else {
        // Fallback simples
        alert('Link de pagamento:\n' + url);
    }
}
