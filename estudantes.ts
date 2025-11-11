// Feito pela aluna Sofia de Sousa

import { promises } from "dns";


export interface Aluno{
    id: number,
    ra: string, 
    nome: string,
    email: string,
};


// Comecando funcoes 
// Essa funcao obtem todos os estudantes da tabela de alunos do mySql
export async function getAllAluno (): Promise<Aluno[]> {
    const conn = await open();

    try{
        const result = await conn.execute(
            // confirmar os  nomes no banco
            ` SELECT ID as "id", RA as "ra", Nome as "nome", Email as "email" FROM Alunos `
        );

        return result.rows as Aluno[];

    }finally{
         await close(conn);
    }
}

// Obtendo o Aluno pelo ID
export async function getAlunoById (id:number): Promise<Aluno | null> {
    // abertura da conexao
    const conn = await open();

    try{
        const result = await conn.execute(
            // confirmar os  nomes no banco
            ` SELECT ID as "id", RA as "ra", Nome as "nome", Email as "email" FROM Alunos 
            WHERE ID = :id`,
            [id]
        );


        return (result.rows && result.rows[0]) as Aluno | null;
    }finally{
         await close(conn);
    }
}

export async function addAluno (ra: string, nome:string, email:string): Promise<number> {
    const conn = await open();

    try{
       
        const result = await conn.execute <{outBinds: {id:number}}>(
            ` INSERT INTO Alunos (RA, Nome, Email) 
              VALUES (:ra, :nome, :email) 
              RETURNING ID INTO :id`,
             

              // Ver essa parte ja que esta em mySql 16:50 
              { ra,nome,email, id:{dir: }}
              {autoComit: true}
        );

        const outBinds = result.outBinds as {id: number []} | undefined;

        // caso nn tenha a constante
        if(!outBinds || !outBinds.id || outBinds.id.length === 0){
            throw new Error (" Erro ao obter um Id retornado na insercao de Aluno");
        }

        return outBinds.id[0];

    }finally{
        await close(conn);
    }
}
