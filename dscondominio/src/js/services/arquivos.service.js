angular
    .module('app')
    .service('ArquivosService', ArquivosService);

    ArquivosService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function ArquivosService($http, $q, $cookies, config, BaseService) {
        return {
            Get: Get,
            Post: Post,
            GetUploadUrl: GetUploadUrl
        };

        function Get(Obj) {
            let URL = `${config.apiURL}/arquivos`;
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

        /**
         * @return {string}
         */
        function GetUploadUrl() {
            return `${config.apiURL}/arquivos`;
        }

        function Post(Obj) {
            let URL = `${config.apiURL}/arquivos`;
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