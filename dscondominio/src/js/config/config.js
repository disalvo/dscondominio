angular
    .module('app')
    .constant('config', {
        /**
         * Configuração da API
         */
        //apiURL: (location.host.indexOf('localhost') !== -1) ? 'http://localhost/api/v1' : (location.host.indexOf('sandbox') !== -1) ? 'https://dscondominio-api-sandbox.disalvoit.com.br/api/v1' : 'https://dscondominio-api.disalvoit.com.br/api/v1',
        //apiURL: 'https://dscondominio-api-sandbox.disalvoit.com.br/api/v1',
        apiURL: 'https://dscondominio-api.disalvoit.com.br/api/v1',
        apiArquivos: (location.host.indexOf('localhost') !== -1) ? 'http://localhost:8080/arquivos/' : (location.host.indexOf('sandbox') !== -1) ? 'https://dscondominio-api-sandbox.disalvoit.com.br/arquivos/' : 'https://dscondominio-api.disalvoit.com.br/arquivos/',
        apiImagens: (location.host.indexOf('localhost') !== -1) ? 'http://localhost:8080/images/' : (location.host.indexOf('sandbox') !== -1) ? 'https://dscondominio-api-sandbox.disalvoit.com.br/images/' : 'https://dscondominio-api.disalvoit.com.br/images/',
        /**
         * Configuração de cliente
         */
        cliente: 'Santel Imóveis',
        logo: 'santel.png',

        sessionTimeout: 9000,

        ocorrenciasTipo: [
            {id: 'ocorrencia', label: 'Ocorrência'},
            {id: 'correspondencia', label: 'Correspondência'},
        ]
    });
