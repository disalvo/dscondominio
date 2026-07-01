angular
    .module('app')
    .service('CategoriasService', CategoriasService);

    CategoriasService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function CategoriasService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
            Typeahead: Typeahead,
            Post: Post,
            Update: Update,
            Delete: Delete,
            DeleteEmMassa: DeleteEmMassa
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/categorias`;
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

        function Get(id) {
            let URL = `${config.apiURL}/categorias/${id}`;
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

        function Typeahead(Obj) {
            let URL = `${config.apiURL}/categorias`;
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
            let URL = `${config.apiURL}/categorias`;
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

        function Update(id, Obj) {
            let URL = `${config.apiURL}/categorias/${id}`;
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

        function Delete(Obj) {
            let URL = `${config.apiURL}/categorias/${Obj}`;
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

        function DeleteEmMassa(Obj) {
            let URL = `${config.apiURL}/categorias/deleteEmMassa`;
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
    }