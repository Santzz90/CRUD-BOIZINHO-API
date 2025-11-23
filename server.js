const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors'); 

const app = express();
const port = 3000; 

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: '', 
    port: 3306,   
    database: 'boizinho' 
});

db.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.stack);
        return;
    }
    console.log('Conectado ao DB MySQL.');
});



app.use(express.static(__dirname));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors()); 
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});



app.get('/animais', (req, res) => {
    const sql = 'SELECT id, nome, etiqueta, data_nascimento, peso_nascimento, pai, mae FROM animais ORDER BY id DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar dados:', err);
            return res.status(500).json({ success: false, error: 'Erro ao buscar animais.' });
        }
        res.json(results);
    });
});

app.post('/animais', (req, res) => {
    const { nome, etiqueta, data_nascimento, peso_nascimento, pai, mae } = req.body;
    
    const sql = `
        INSERT INTO animais (nome, etiqueta, data_nascimento, peso_nascimento, pai, mae) 
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    const values = [
        nome, 
        etiqueta || null, 
        data_nascimento || null, 
        parseFloat(peso_nascimento) || null, 
        pai || null, 
        mae || null
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Erro ao inserir dados:', err);
            return res.status(500).json({ success: false, error: 'Erro ao inserir o animal.' });
        }
        res.status(201).json({ success: true, id: result.insertId, message: 'Animal inserido com sucesso!' });
    });
});

app.get('/animais/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT id, nome, etiqueta, DATE_FORMAT(data_nascimento, "%Y-%m-%d") as data_nascimento, peso_nascimento, pai, mae FROM animais WHERE id = ?';
    
    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error('Erro ao buscar animal:', err);
            return res.status(500).json({ success: false, error: 'Erro ao buscar animal por ID.' });
        }
        if (results.length === 0) {
            return res.status(404).json({ success: false, error: 'Animal não encontrado.' });
        }
        res.json(results[0]);
    });
});


app.put('/animais/:id', (req, res) => {
    const { id } = req.params;
    const { nome, etiqueta, data_nascimento, peso_nascimento, pai, mae } = req.body;
    
    const sql = `
        UPDATE animais 
        SET nome = ?, etiqueta = ?, data_nascimento = ?, peso_nascimento = ?, pai = ?, mae = ?
        WHERE id = ?
    `;
    const values = [
        nome, 
        etiqueta || null, 
        data_nascimento || null, 
        parseFloat(peso_nascimento) || null, 
        pai || null, 
        mae || null,
        id
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Erro ao atualizar dados:', err);
            return res.status(500).json({ success: false, error: 'Erro ao atualizar o animal.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Animal não encontrado para atualização.' });
        }
        res.json({ success: true, message: 'Animal atualizado com sucesso!' });
    });
});


app.delete('/animais/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM animais WHERE id = ?';
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao remover animal:', err);
            return res.status(500).json({ success: false, error: 'Erro ao remover o animal.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Animal não encontrado para remoção.' });
        }
        res.json({ success: true, message: 'Animal removido com sucesso!' });
    });
});


app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});