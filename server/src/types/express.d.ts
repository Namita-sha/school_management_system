import {userRole} from '../models/User';
declare global{
    namespace Express{
        interface Request{
            user?:{
                userId:string;
                role:userRole;
            };
        }
    }
}
export {}; //makes file a module