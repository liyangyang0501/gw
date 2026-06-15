

export namespace AuthApi {
    /** 登录接口参数 */
    export interface LoginParams {
        password?: string;
        username?: string;
    }

    /** 登录接口返回值 */
    export interface LoginResult {
        accessToken: string;
        buttonMenuList: any;
    }

    export interface RefreshTokenResult {
        data: string;
        status: number;
    }
}
