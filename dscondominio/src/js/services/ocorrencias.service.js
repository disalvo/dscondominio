angular
    .module('app')
    .service('OcorrenciasService', OcorrenciasService);

    OcorrenciasService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function OcorrenciasService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
            GetStatus: GetStatus,
            Post: Post,
            AlterarStatus: AlterarStatus,
            Delete: Delete,
            GetUploadUrl: GetUploadUrl,
            GetAnexos: GetAnexos,
            GetUnidades: GetUnidades
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/ocorrencias`;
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

        function Get(Obj) {
            let URL = `${config.apiURL}/ocorrencias/${Obj}`;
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

        function GetStatus() {
            let URL = `${config.apiURL}/ocorrencias/getStatus`;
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

        function GetAnexos(Obj) {
            let URL = `${config.apiURL}/ocorrencias/getAnexos/${Obj}`;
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

        function Post(Obj) {
            let URL = `${config.apiURL}/ocorrencias`;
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

        function AlterarStatus(Obj) {
            let URL = `${config.apiURL}/ocorrencias/alterarStatus`;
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
            let URL = `${config.apiURL}/ocorrencias/${Obj}`;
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

        function GetUnidades(Obj) {
            let URL = `${config.apiURL}/ocorrencias/getUnidades`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                params: Obj
            }).then(function(response) {
                return BaseService.response(response);
            })
            .catch(function(err){
                return $q.reject(err.data);
            });
        }

        /**
         * @return {string}
         */
        function GetUploadUrl() {
            return `${config.apiURL}/ocorrencias/upload`;
        }
    }