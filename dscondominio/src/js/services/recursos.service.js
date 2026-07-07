angular
    .module('app')
    .service('RecursosService', RecursosService);

    RecursosService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function RecursosService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
            Post: Post,
            Put: Put,
            Delete: Delete
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/recursos`;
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
            let URL = `${config.apiURL}/recursos/${Obj}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Post(Obj) {
            let URL = `${config.apiURL}/recursos`;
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
            let URL = `${config.apiURL}/recursos/${id}`;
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

        function Delete(Obj) {
            let URL = `${config.apiURL}/recursos/${Obj}`;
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