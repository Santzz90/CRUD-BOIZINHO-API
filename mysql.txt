CREATE SCHEMA boizinho
DEFAULT CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
USE boizinho;
CREATE TABLE animais (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  
  nome VARCHAR(100) NOT NULL COMMENT 'Nome do animal',
  etiqueta VARCHAR(50) UNIQUE COMMENT 'Identificador único/etiqueta (Ex: Brinco)',
  data_nascimento DATE COMMENT 'Data de nascimento do animal',
  peso_nascimento DECIMAL(5, 2) COMMENT 'Peso do animal ao nascer (em Kg)',
  pai VARCHAR(100) COMMENT 'Nome do pai',
  mae VARCHAR(100) COMMENT 'Nome da mãe'
)
ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci
COMMENT='tabela para armazenar informações de animais.';

SELECT * FROM animais;