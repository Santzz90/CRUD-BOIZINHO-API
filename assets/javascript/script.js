document.addEventListener('DOMContentLoaded', () => {
    // 1. Carrega os dados do DB quando a página estiver pronta (READ)
    loadAnimals();
    
    // 2. Controla o envio do formulário (CREATE ou UPDATE)
    document.getElementById('animalForm').addEventListener('submit', submitForm);
});

// URL base para os endpoints da API no Node.js
const API_URL = 'http://localhost:3000/animais';

async function submitForm(event) {
    event.preventDefault(); // Impede o envio padrão do formulário (recarregamento)

    const form = event.target;
    const animalId = document.getElementById('animal_id').value;
    const method = animalId ? 'PUT' : 'POST'; // Usa PUT para UPDATE, POST para CREATE
    const url = animalId ? `${API_URL}/${animalId}` : API_URL;

    // Constrói os dados do formulário como URLSearchParams
    const formData = new URLSearchParams();
    for (const pair of new FormData(form)) {
        formData.append(pair[0], pair[1]);
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
        });

        const result = await response.json();

        if (response.ok) {
            alert(animalId ? 'Animal atualizado com sucesso!' : 'Animal adicionado com sucesso!');
            form.reset(); // Limpa o formulário
            resetFormMode(); // Volta para o modo de Criação
            loadAnimals(); // Recarrega a tabela para mostrar o resultado
        } else {
            alert('Erro ao salvar o animal: ' + (result.error || 'Erro desconhecido.'));
        }
    } catch (error) {
        console.error('Erro de rede:', error);
        alert('Erro de comunicação com o servidor. Verifique se o Node.js está rodando.');
    }
}

function resetFormMode() {
    document.getElementById('animal_id').value = '';
    document.getElementById('submit_btn').value = 'Salvar';
    document.getElementById('submit_btn').classList.remove('update-mode');
}

async function loadAnimals() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '<tr><td colspan="8">Carregando dados...</td></tr>';
    
    try {
        const response = await fetch(API_URL, { method: 'GET' });
        const animals = await response.json();

        tableBody.innerHTML = ''; // Limpa o "Carregando"

        if (animals.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8">Nenhum animal cadastrado.</td></tr>';
            return;
        }

        animals.forEach(animal => {
            const row = tableBody.insertRow();
            row.id = `animal-${animal.id}`; 
            
            // Formata a data para visualização (DD/MM/AAAA)
            const dataNasc = animal.data_nascimento 
                ? new Date(animal.data_nascimento).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) 
                : 'N/A';

            // Cria as células da linha
            row.insertCell(0).innerHTML = animal.id;
            row.insertCell(1).innerHTML = animal.nome;
            row.insertCell(2).innerHTML = animal.etiqueta || 'N/A';
            row.insertCell(3).innerHTML = dataNasc;
            row.insertCell(4).innerHTML = (animal.peso_nascimento || '0.00') + ' kg';
            row.insertCell(5).innerHTML = animal.pai || 'N/A';
            row.insertCell(6).innerHTML = animal.mae || 'N/A';

            // Botões de Ação (Editar e Remover)
            const actionCell = row.insertCell(7);
            actionCell.innerHTML = `
                <button class='edit-btn' onclick='editAnimal(${animal.id})'>Editar</button>
                <button class='remove-btn' onclick='deleteAnimal(${animal.id})'>Remover</button>
            `;
        });
        
    } catch (error) {
        console.error('Erro ao carregar animais:', error);
        tableBody.innerHTML = '<tr><td colspan="8">Erro ao carregar os dados. Verifique o console e o servidor Node.js.</td></tr>';
    }
}

async function editAnimal(id) {
    try {
        // Faz o GET para o endpoint /animais/:id
        const response = await fetch(`${API_URL}/${id}`, { method: 'GET' });
        const animal = await response.json();

        if (response.status !== 200) {
            alert('Registro não encontrado!');
            return;
        }

        // Preenche os campos do formulário para edição
        document.getElementById('animal_id').value = animal.id;
        document.getElementById('nome').value = animal.nome;
        document.getElementById('etiqueta').value = animal.etiqueta || '';
        document.getElementById('data_nascimento').value = animal.data_nascimento; // Formato YYYY-MM-DD
        document.getElementById('peso_nascimento').value = animal.peso_nascimento || '';
        document.getElementById('pai').value = animal.pai || '';
        document.getElementById('mae').value = animal.mae || '';
        
        // Altera a interface para o modo de Edição
        const submitBtn = document.getElementById('submit_btn');
        submitBtn.value = "Atualizar Registro";
        submitBtn.classList.add('update-mode');

        // Rola para o topo do formulário
        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
        console.error('Erro ao buscar dados para edição:', error);
        alert('Não foi possível carregar os dados do registro.');
    }
}


async function deleteAnimal(id) {
    if (!confirm(`Tem certeza que deseja remover o animal ID ${id}?`)) {
        return;
    }

    try {
        // Faz o DELETE para o endpoint /animais/:id
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

        if (response.ok) {
            alert('Animal removido com sucesso!');
            loadAnimals(); // Recarrega a tabela para refletir a mudança
        } else {
            const result = await response.json();
            alert('Erro ao remover o animal: ' + (result.error || 'Erro desconhecido.'));
        }
    } catch (error) {
        console.error('Erro de rede ao remover:', error);
        alert('Erro de comunicação com o servidor.');
    }
}