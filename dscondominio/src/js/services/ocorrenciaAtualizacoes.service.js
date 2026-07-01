angular
    .module('app')
    .service('OcorrenciaAtualizacoesService', OcorrenciaAtualizacoesService);

    OcorrenciaAtualizacoesService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function OcorrenciaAtualizacoesService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Post: Post,
            Delete: Delete
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/ocorrenciaAtualizacoes`;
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

        function Post(Obj) {
            let URL = `${config.apiURL}/ocorrenciaAtualizacoes`;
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

        function Delete(Obj) {
            let URL = `${config.apiURL}/ocorrenciaAtualizacoes/${Obj}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'DELETE'
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }