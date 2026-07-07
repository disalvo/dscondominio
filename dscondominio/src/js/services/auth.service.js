angular
    .module('app')
    .service('AuthService', AuthService);

    AuthService.$injector = ['$http', '$q', '$cookies', 'config', '$state'];

    function AuthService($http, $q, $cookies, config, $state, $rootScope) {
        return {
            isAuthenticated: isAuthenticated,
            Login: Login,
            Logout: Logout,
            Logged: Logged,
            setCredentials: setCredentials,
            getCredentials: getCredentials,
            refreshSession: refreshSession,
            setHeaders: setHeaders,
            getOut: getOut
        };

        function Login(params) {
            let deferred = $q.defer();

            return $http({
                url: `${config.apiURL}/login`,
                method: 'POST',
                data: params
            }).then(function (response) {
                return response.data;
            }, function (response) {
                return response.data;
            });
        }

        function Logout() {
            let params = {
                "userName": $cookies.get('userName'),
                "sessionKey": $cookies.get('sessionKey')
            };

            return $http({
                url: `${config.apiURL}/logout`,
                method: 'POST',
                data: params
            }).then(function (response) {
                getOut();
                return response.data;
            }, function (erro) {
                return erro.data;
            });
        }

        function Logged(authHeader) {
            if(angular.isUndefined(authHeader))
                authHeader = $cookies.get('sessionKey');

            return $http({
                url: `${config.apiURL}/auth/logged`,
                method: 'GET',
                params: {'_t': authHeader}
            }).then(function (response) {
                return response.data;
            }, function (erro) {
                return erro.data;
            });
        }

        function getOut() {
            destroyCookies();
            cleanAllHeaders();
            $state.go('appSimple.login');
        }

        function isAuthenticated() {
            let sessionData = $cookies.getAll();
            return angular.isDefined(sessionData.sessionKey);
        }

        function setCredentials(sessionData) {
            let expireDate = new Date();
            let time = expireDate.getTime() + (config.sessionTimeout * 60 * 1000);
            $rootScope.expirationTime = time;
            expireDate.setTime(time);
            // Setting a cookie
            $cookies.put('id', sessionData.id, {expires: expireDate});
            $cookies.put('nome', sessionData.nome, {expires: expireDate});
            $cookies.put('email', sessionData.email, {expires: expireDate});
            $cookies.put('sessionKey', sessionData.api_token, {expires: expireDate});
            $cookies.put('perfil', sessionData.perfil, {expires: expireDate});
            $cookies.put('unidadeStr', sessionData.unidadeStr, {expires: expireDate});
            $cookies.put('unidadesDisponiveis', JSON.stringify(sessionData.unidadesDisponiveis), {expires: expireDate});

            if(sessionData.condominio_id !== null)
                $cookies.put('condominio', sessionData.condominio_id, {expires: expireDate});

            if(sessionData.condominio_nome !== null)
                $cookies.put('condominioNome', sessionData.condominio_nome, {expires: expireDate});

            cleanAllHeaders();
            setHeaders(sessionData.api_token);
        }

        function getCredentials() {
            return $cookies.getAll();
        }

        function cleanAllHeaders() {
            /*angular.forEach($http.defaults.headers.common, (v, k) => {
                delete $http.defaults.headers.common[k];
            });*/
            $http.defaults.headers.common = {};
        }

        /**
         * Define o header para requisição $http
         * @param sessionKey
         */
        function setHeaders(sessionKey) {
            if(angular.isUndefined($http.defaults.headers.common['Authorization-Key'])) {
                $http.defaults.headers.common['Authorization-Key'] = sessionKey;
            }
        }

        function destroyCookies() {
            $cookies.remove('id');
            $cookies.remove('nome');
            $cookies.remove('email');
            $cookies.remove('sessionKey');
            $cookies.remove('condominio');
            $cookies.remove('condominioNome');
            $cookies.remove('perfil');
        }

        function destroyHeaders() {
            if (angular.isDefined($http.defaults.headers.common['Authorization-Key'])) {
                delete $http.defaults.headers.common['Authorization-Key'];
            }
        }

        function refreshSession() {
            let expireDate = new Date();
            let time = expireDate.getTime() + (config.sessionTimeout * 60 * 1000);
            $rootScope.expirationTime = time;
            expireDate.setTime(time);

            angular.forEach($cookies.getAll(), function(value, key) {
                $cookies.put(key, value, {expires: expireDate})
            });

            setHeaders($cookies.get('sessionKey'));
        }
    }