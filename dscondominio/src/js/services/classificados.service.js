angular
    .module('app')
    .service('ClassificadosService', ClassificadosService);

    ClassificadosService.$injector = ['$http', '$q', '$cookies', 'config', BaseService];

    function ClassificadosService($http, $q, $cookies, config, BaseService) {
        return {
            GetList,
            GetCategorias,
            Get,
            Post,
            Put,
            Ativar,
            Delete
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/classificados`;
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

        function GetCategorias(Obj) {
            let URL = `${config.apiURL}/classificados/categorias`;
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
            let URL = `${config.apiURL}/classificados/${Obj}`;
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
            let URL = `${config.apiURL}/classificados`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj,
                headers: { 'Content-Type': undefined},
                transformRequest: angular.identity
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Put(id, Obj) {
            let URL = `${config.apiURL}/classificados/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Ativar(id, Obj) {
            let URL = `${config.apiURL}/classificados/ativar/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'PUT',
                data: Obj
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Delete(id) {
            let URL = `${config.apiURL}/classificados/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'DELETE'
            }).then(function (response) {
                return BaseService.response(response);
            }).catch(function (response) {
                return BaseService.response(response);
            });
        }
    }