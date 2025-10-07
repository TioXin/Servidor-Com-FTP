const fs = require ('fs');
const path = require('path');

const FTPServer = require ('ftp-srv');

const ftpFolder = path.join(__dirname, 'ftp_uploads');

// Criando a pasta do diretorio para salvar os arquivos
fs.mkdirSync(ftpFolder, { recursive: true });

// Para armazenar logs
const logFilePath = path.join(__dirname, 'uploads.log');

// Funcao para registrar os logs
function logUpload(fileName){

    const time = new Date().toDateString();
    const message = `[UPLOAD] ${fileName} - ${time}\n`;

    fs.appendFileSync (logFilePath, message);
    console.log('Log Gravado', message.trim());
};

const server = new FTPServer({ 
    url: 'ftp://127.0.0.1:21',
    anonymous: false,
    pasv_min:1024, // Porta minima para conexoes
    pasv_max:1050, // Porta maxima para conexoes
    pasv_url:'127.0.0.1'
});

const USER = 'admin';
const PASSWORD = '1234';

server.on('login', ({username, password}, resolve, reject)=>{
    console.log(`Tentativa de login: ${username}`);

    // Validar as credenciais
    if(username === USER && password === PASSWORD){
        console.log('Login autorizado');
        resolve({ root:ftpFolder});
    } else {
        reject(new Error('Credenciais inválidas'))
    }
});

// Inicializar o servidor
server.listen().then( ()=>{
    console.log(`Servidor FTP rodando em ftp://127.0.0.1:21`)

    fs.watch(ftpFolder, (eventType, fileName)=>{

        if(eventType === 'rename' && fileName){
            const fullPath = path.join(ftpFolder, fileName)
       
        if(fs.existsSync(fullPath)){
            logUpload(fileName);
        }
    }
    })
})