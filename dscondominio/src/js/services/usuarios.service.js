angular
    .module('app')
    .service('UsuariosService', UsuariosService);

    UsuariosService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function UsuariosService($http, $q, $cookies, config, BaseService) {
        return {
            Get: Get,
            GetList: GetList,
            Post: Post,
            Put: Put,
            Delete: Delete,
            UrlImportar: UrlImportar,
            GetCondominiosUsuario: GetCondominiosUsuario,
            GetCondominiosByEmpresaUsuario: GetCondominiosByEmpresaUsuario,
            Importar: Importar,
            AlterarSenha,
            AlterarPerfil,
            TrocarUnidade,
            Contato,
            AtualizacaoCadastral,
            GetAtualizacaoCadastral,
            UpdateNotificacoes,
        };

        function Get(id) {
            let URL = `${config.apiURL}/usuario/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET'
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function GetList(Obj) {
            let URL = `${config.apiURL}/usuarios`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function GetCondominiosUsuario(Obj) {
            let URL = `${config.apiURL}/usuarios/getCondominiosUsuario`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function GetCondominiosByEmpresaUsuario(Obj) {
            let URL = `${config.apiURL}/usuarios/getCondominiosByEmpresaUsuario`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function UrlImportar(Obj) {
            return `${config.apiURL}/usuarios/preImportar`
        }

        function Post(Obj) {
            let URL = `${config.apiURL}/usuarios`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        function Importar(Obj) {
            let URL = `${config.apiURL}/usuarios/importar`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Put(id, obj) {
            let URL = `${config.apiURL}/usuarios/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function AlterarPerfil(id, obj) {
            let URL = `${config.apiURL}/usuarios/alterarPerfil/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Delete(id) {
            let URL = `${config.apiURL}/usuarios/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'DELETE',
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function AlterarSenha(Obj) {
            let URL = `${config.apiURL}/auth/trocarSenha`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            })
            .then(function (response) {
                return response;
            });
        }

        function TrocarUnidade(Obj) {
            let URL = `${config.apiURL}/usuarios/trocarUnidade`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            })
            .then(function (response) {
                return BaseService.response(response);
            });
        }

        function Contato(Obj) {
            let URL = `${config.apiURL}/usuarios/contato`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        function AtualizacaoCadastral(Obj) {
            let URL = `${config.apiURL}/usuarios/atualizacaoCadastral`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        function UpdateNotificacoes(id, Obj) {
            let URL = `${config.apiURL}/usuarios/updateNotificacoes/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        function GetAtualizacaoCadastral() {
            let URL = `${config.apiURL}/usuarios/getAtualizacaoCadastral`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }
    }
