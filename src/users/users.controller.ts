import { Controller, Post ,Body} from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto.js';
@Controller('auth')
export class UsersController {
    @Post('/signup')
    createUser(@Body() body: CreateUserDto) {
    console.log(body);

    }
}
