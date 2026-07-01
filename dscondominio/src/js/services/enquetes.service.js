angular
    .module('app')
    .service('EnquetesService', EnquetesService);

    EnquetesService.$injector = ['$http', '$q', '$cookies', 'config', BaseService];

    function EnquetesService($http, $q, $cookies, config, BaseService) {
        return {
            GetList,
            Get,
            Post,
            Put,
            Ativar,
            Delete,
            Votar,
            Resultados,
            Relatorio,
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/enquetes`;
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
            let URL = `${config.apiURL}/enquetes/${Obj}`;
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
            let URL = `${config.apiURL}/enquetes`;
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

        function Put(id, Obj) {
            let URL = `${config.apiURL}/enquetes/${id}`;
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
            let URL = `${config.apiURL}/enquetes/ativar/${id}`;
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
            let URL = `${config.apiURL}/enquetes/${id}`;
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

        function Votar(Obj) {
            let URL = `${config.apiURL}/enquetes/votar`;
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

        function Resultados(Obj) {
            let URL = `${config.apiURL}/enquetes/resultados/${Obj}`;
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

        function Relatorio(id) {
            let URL = `${config.apiURL}/enquetes/relatorio/${id}`;
            let deferred = $q.defer();
            return $http({
                url: URL,
                method: 'GET',
                responseType: 'arraybuffer',
            }).then(function (response) {
                return BaseService.response(response);
            }, function (response) {
                return BaseService.response(response);
            });
        }
    }