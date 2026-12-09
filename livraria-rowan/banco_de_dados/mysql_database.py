import os
import sys
from contextlib import closing

import mysql.connector
from mysql.connector import Error


DB_CONFIG = {
    "host": os.getenv("MYSQL_HOST", "localhost"),
    "port": int(os.getenv("MYSQL_PORT", "3306")),
    "user": os.getenv("MYSQL_USER", "root"),
    "password": os.getenv("MYSQL_PASSWORD", ""),
    "database": os.getenv("MYSQL_DATABASE", "scriptorium"),
}


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'comum',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    autor VARCHAR(150) NOT NULL,
    preco DECIMAL(10,2) NOT NULL DEFAULT 0,
    categoria VARCHAR(100) NOT NULL,
    paginas INT NOT NULL DEFAULT 1,
    sinopse TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS avaliacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    livro_id INT NOT NULL,
    usuario_id INT,
    nota TINYINT NOT NULL,
    texto TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livro_id) REFERENCES livros(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    CONSTRAINT nota_valida CHECK (nota BETWEEN 1 AND 5)
);

CREATE TABLE IF NOT EXISTS clubes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(180) NOT NULL,
    descricao TEXT,
    dono_id INT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dono_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pedido_itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    livro_id INT NOT NULL,
    quantidade INT NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (livro_id) REFERENCES livros(id)
);
"""


def conectar():
    """Abre uma conexão com o banco configurado pelas variáveis de ambiente."""
    try:
        return mysql.connector.connect(**DB_CONFIG)
    except Error as erro:
        print(f"Erro ao conectar ao MySQL: {erro}")
        return None


def criar_banco():
    """Cria o banco e as tabelas necessárias."""
    config_sem_banco = dict(DB_CONFIG)
    nome_banco = config_sem_banco.pop("database")

    try:
        with closing(mysql.connector.connect(**config_sem_banco)) as conexao:
            with closing(conexao.cursor()) as cursor:
                cursor.execute(
                    f"CREATE DATABASE IF NOT EXISTS `{nome_banco}` "
                    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                )
    except Error as erro:
        print(f"Erro ao criar o banco: {erro}")
        return False

    conexao = conectar()
    if not conexao:
        return False

    try:
        with closing(conexao) as aberta:
            with closing(aberta.cursor()) as cursor:
                for comando in SCHEMA_SQL.split(";"):
                    if comando.strip():
                        cursor.execute(comando)
            aberta.commit()
        print(f"Banco '{nome_banco}' e tabelas criados com sucesso.")
        return True
    except Error as erro:
        print(f"Erro ao criar tabelas: {erro}")
        return False


def listar_livros():
    """Retorna todos os livros cadastrados."""
    conexao = conectar()
    if not conexao:
        return []

    try:
        with closing(conexao) as aberta:
            with closing(aberta.cursor(dictionary=True)) as cursor:
                cursor.execute(
                    "SELECT id, titulo, autor, preco, categoria, paginas, sinopse "
                    "FROM livros ORDER BY titulo"
                )
                return cursor.fetchall()
    except Error as erro:
        print(f"Erro ao listar livros: {erro}")
        return []


def adicionar_livro(titulo, autor, preco, categoria, paginas, sinopse=""):
    """Insere um livro no banco."""
    conexao = conectar()
    if not conexao:
        return None

    try:
        with closing(conexao) as aberta:
            with closing(aberta.cursor()) as cursor:
                cursor.execute(
                    """
                    INSERT INTO livros (titulo, autor, preco, categoria, paginas, sinopse)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (titulo.strip(), autor.strip(), preco, categoria.strip(), paginas, sinopse.strip()),
                )
                aberta.commit()
                print(f"Livro cadastrado com ID {cursor.lastrowid}.")
                return cursor.lastrowid
    except Error as erro:
        print(f"Erro ao cadastrar livro: {erro}")
        return None


def excluir_livro(livro_id):
    """Exclui um livro pelo identificador."""
    conexao = conectar()
    if not conexao:
        return False

    try:
        with closing(conexao) as aberta:
            with closing(aberta.cursor()) as cursor:
                cursor.execute("DELETE FROM livros WHERE id = %s", (livro_id,))
                aberta.commit()
                if cursor.rowcount:
                    print("Livro excluído.")
                    return True
                print("Livro não encontrado.")
                return False
    except Error as erro:
        print(f"Erro ao excluir livro: {erro}")
        return False


def main():
    print("Conectando ao MySQL...")
    if not criar_banco():
        sys.exit(1)

    if "--listar" in sys.argv:
        livros = listar_livros()
        for livro in livros:
            print(f"#{livro['id']} - {livro['titulo']} - R$ {livro['preco']:.2f}")


if __name__ == "__main__":
    main()
