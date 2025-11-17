import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from '@nestjs/jwt';
import { UsersService } from "../users/user.service";
import { UserLoginDto } from "./dtos/user-login.dto";
import { stringToSha1 } from "./crypto.utils";
import { UserRegisterDto } from "./dtos/user-register.dto";
import { UserRegisterResponseDto } from "./dtos/register-response.dto";

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) {}

    async login(body: UserLoginDto): Promise<any> {
        const user = await this.usersService.findByEmail(body.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const hashedPassword = stringToSha1(body.password);
        if (user.password !== hashedPassword) {
            throw new UnauthorizedException('Invalid credentials');
        }
        
        const payload = { sub: user.id, email: user.email };
        const access_token = this.jwtService.sign(payload);

        return { 
            access_token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
            }
        };
    }
    
    async register(body: UserRegisterDto): Promise<any> {
        const user = await this.usersService.findByEmail(body.email);
        if (user) {
            throw new ConflictException("User already exists");
        }
        const hashedPassword = stringToSha1(body.password);
        const newUser = await this.usersService.createUser({
            email: body.email,
            password: hashedPassword,
            fullName: body.fullName,
        });
        
        const payload = { sub: newUser.id, email: newUser.email };
        const access_token = this.jwtService.sign(payload);

        return { 
            access_token,
            user: {
                id: newUser.id,
                email: newUser.email,
                fullName: newUser.fullName,
            }
        };
    }
}