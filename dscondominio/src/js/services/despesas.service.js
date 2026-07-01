angular
    .module('app')
    .service('DespesasService', DespesasService);

    DespesasService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function DespesasService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            Get: Get,
            Post: Post,
            Exportar: Exportar,
            Update: Update,
            Delete: Delete,
            DeleteEmMassa: DeleteEmMassa
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/despesas`;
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
            let URL = `${config.apiURL}/despesas/${id}`;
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
            let URL = `${config.apiURL}/despesas`;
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

        function Exportar(Obj) {
            let URL = `${config.apiURL}/despesas/exportar`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'POST',
                data: Obj,
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }

        function Update(id, Obj) {
            let URL = `${config.apiURL}/despesas/${id}`;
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
            let URL = `${config.apiURL}/despesas/${Obj}`;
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
            let URL = `${config.apiURL}/despesas/deleteEmMassa`;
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