angular
    .module('app')
    .service('BaseService', BaseService);

    BaseService.$injector = ['$http', '$q', '$cookies', 'config', 'AuthService'];

    function BaseService($http, $q, $cookies, config, AuthService) {
        return {
            response: response
        };

        function response(r) {
            // usuário foi deslogado
            if(r.status === 401) {
                AuthService.getOut();
            }

            return r.data;
        }
    }