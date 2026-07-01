angular
    .module('app')
    .service('DocumentosService', DocumentosService);

    DocumentosService.$injector = ['$http', '$q', '$cookies', 'config', BaseService];

    function DocumentosService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
            ListSimple: ListSimple,
            Get: Get,
            Post: Post,
            Put: Put,
            Delete: Delete,
            GetUploadUrl: GetUploadUrl
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/documentos`;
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
        function ListSimple(Obj) {
            let URL = `${config.apiURL}/documentos/listSimple`;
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
            let URL = `${config.apiURL}/documentos/${Obj}`;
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
            let URL = `${config.apiURL}/documentos`;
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
            let URL = `${config.apiURL}/documentos/${id}`;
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
            let URL = `${config.apiURL}/documentos/${Obj}`;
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

        /**
         * @return {string}
         */
        function GetUploadUrl() {
            return `${config.apiURL}/documentos/upload`;
        }
    }
