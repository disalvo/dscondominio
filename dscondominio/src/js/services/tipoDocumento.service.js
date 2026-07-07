angular
    .module('app')
    .service('TipoDocumentoService', TipoDocumentoService);

    TipoDocumentoService.$injector = ['$http', '$q', '$cookies', 'config', 'BaseService'];

    function TipoDocumentoService($http, $q, $cookies, config, BaseService) {
        return {
            GetList: GetList,
        };

        function GetList(Obj) {
            let URL = `${config.apiURL}/tiposDocumentos`;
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
    }