angular
    .module('app')
    .service('BoletosService', BoletosService);

    BoletosService.$injector = ['$http', '$q', '$cookies', 'config', BaseService];

    function BoletosService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            GetAdmList: GetAdmList,
            Get: Get,
            Update: Update,
            Delete: Delete,
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/boletos`;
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

        function GetAdmList(Obj) {
            let URL = `${config.apiURL}/boletos/admListagem`;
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
            let URL = `${config.apiURL}/boletos/${Obj}`;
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

        function Update(id, Obj) {
            let URL = `${config.apiURL}/boletos/${id}`;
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
            let URL = `${config.apiURL}/boletos/${Obj}`;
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
