PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS carros;
DROP TABLE IF EXISTS categorias;

CREATE TABLE categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  descricao TEXT NOT NULL
);

CREATE TABLE carros (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  ano INTEGER NOT NULL CHECK (ano BETWEEN 1990 AND 2100),
  placa TEXT NOT NULL UNIQUE,
  cor TEXT NOT NULL,
  cambio TEXT NOT NULL CHECK (cambio IN ('Manual', 'Automático')),
  combustivel TEXT NOT NULL CHECK (combustivel IN ('Flex', 'Gasolina', 'Diesel', 'Elétrico', 'Híbrido')),
  lugares INTEGER NOT NULL CHECK (lugares BETWEEN 2 AND 15),
  quilometragem INTEGER NOT NULL CHECK (quilometragem >= 0),
  valor_diaria REAL NOT NULL CHECK (valor_diaria > 0),
  disponivel INTEGER NOT NULL DEFAULT 1 CHECK (disponivel IN (0, 1)),
  categoria_id INTEGER NOT NULL REFERENCES categorias(id),
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_carros_categoria ON carros(categoria_id);
CREATE INDEX idx_carros_disponivel ON carros(disponivel);

INSERT INTO categorias (nome, descricao) VALUES
('Econômico', 'Baixo consumo, ideal para o dia a dia'),
('Compacto', 'Pequeno e ágil para a cidade'),
('Sedan', 'Conforto e porta-malas amplo para viagens'),
('SUV', 'Espaço, altura e conforto em diferentes rotas'),
('Picape', 'Robustez para trabalho e estrada'),
('Minivan', 'Ideal para famílias e grupos');

INSERT INTO carros (marca, modelo, ano, placa, cor, cambio, combustivel, lugares, quilometragem, valor_diaria, disponivel, categoria_id) VALUES
('Fiat', 'Mobi', 2023, 'QWE1A23', 'Branco', 'Manual', 'Flex', 4, 18200, 120.00, 1, 1),
('Volkswagen', 'Gol', 2022, 'RTY2B34', 'Prata', 'Manual', 'Flex', 5, 34100, 110.00, 1, 1),
('Chevrolet', 'Onix', 2024, 'UIO3C45', 'Vermelho', 'Manual', 'Flex', 5, 9800, 140.00, 0, 1),
('Hyundai', 'HB20', 2023, 'PAS4D56', 'Cinza', 'Automático', 'Flex', 5, 15400, 150.00, 1, 2),
('Renault', 'Kwid', 2023, 'DFG5E67', 'Laranja', 'Manual', 'Flex', 4, 21000, 115.00, 1, 2),
('Toyota', 'Corolla', 2024, 'HJK6F78', 'Preto', 'Automático', 'Híbrido', 5, 7600, 260.00, 1, 3),
('Honda', 'Civic', 2023, 'LZX7G89', 'Prata', 'Automático', 'Gasolina', 5, 19800, 280.00, 0, 3),
('Jeep', 'Renegade', 2024, 'CVB8H90', 'Verde', 'Automático', 'Flex', 5, 8300, 300.00, 1, 4),
('Volkswagen', 'T-Cross', 2024, 'TYU1K23', 'Azul', 'Automático', 'Flex', 5, 11200, 310.00, 0, 4),
('Toyota', 'Hilux', 2023, 'NMQ9I01', 'Branco', 'Automático', 'Diesel', 5, 26500, 420.00, 1, 5),
('Fiat', 'Toro', 2022, 'WER0J12', 'Cinza', 'Automático', 'Diesel', 5, 38700, 320.00, 1, 5),
('Chevrolet', 'Spin', 2022, 'IOP2L34', 'Prata', 'Manual', 'Flex', 7, 41300, 230.00, 1, 6);
