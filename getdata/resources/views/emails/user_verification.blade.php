<!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Verify Your Email</title>
            </head>
            <body>
                <div class="top">
                    <img src="http://getdata.local/storage/image/logo.png" alt="getdata"/>
                </div>
                <div class="content">
                    <label class="lb-top">Thank you for registering!</label>
                    <p class="p-top">
                        Please review your registration details before proceeding
                        <ul>
                            <li><b>User Id:</b> <i>{{$id}}</i></li>
                            <li><b>User Name:</b> <i>{{$name}}</i></li>
                            <li><b>Access Level:</b> <i>{{$level}}</i> </li>
                            <li><b>Project Name:</b> <i>{{$project}}</i> </li>
                            <li><b>Default Region:</b> <i>{{$region}}</i> </li>
                        </ul>  
                    </p>   
                    <p class="p-top">
                        Click the button below to: 
                        <ul>
                            <li>Verify your email address</li>
                            <li>Reset your password:</li>
                            <li>Activate your system user</li>
                        </ul>   
                    </p>    
                    <p class="p-top">
                        @if(!isset($confirm))
                            <a href="{{$url}}" style="padding:10px 20px;background-color:#38b6ff;color:white;text-decoration:none;border-radius:5px;">
                                Verify Email
                            </a>
                        @endif

                        @if(isset($confirm))
                            <form method='post' action='/confirm-user'>
                                @csrf
                                <p>
                                    Please insert your new password:
                                    <input type='hidden' name='project' value={{$project}} />
                                    <input type='hidden' name='name' value={{$name}} />
                                    <input type='hidden' name='email' value={{$email}} />
                                    <input type='hidden' name='dbname' value={{$dbname}} />
                                    <input type='password' name='password'class="ipt"/>
                                    <input type='submit' value='CONFIRM' class="btn"/>
                                </p>
                            </form>
                        @endif
                        
                    </p>    
                    <br>
                    <label class="lb-bottom">If you didn’t request this, please ignore this message.</label>
                </div>
                <br><br>
                <p></p>
                <div class='footer'>
                    @Getdata
                </div>
            </body>
            <style>
                body{
                    font-family: Verdana, Geneva, Tahoma, sans-serif;
                    height: 100%;
                    width: 100%;
                    overflow-x: hidden;
                    color:rgb(17, 56, 68);
                }
                .top {
                    background-image: url('http://getdata.local/storage/image/top.png');
                    height: 8%;
                    background-size: cover;
                    box-shadow: 1px 1px 5px rgb(188, 188, 248);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 4px;
                    margin-bottom: 20px;                   
                }
                .content{
                    display: flex;
                    flex-direction: column;
                    width: 50%;
                    margin:auto;
                }
                label{
                    text-align: center;
                    /* background-color: gray; */
                    color: white;
                    background-image: linear-gradient(to right, grey, #1d73b3);
                }
                .lb-top{
                    font-size: 1.2rem;
                    margin-bottom: 20px;
                }
                .lb-bottom{
                    margin-top: 20px;
                }
                .content p{
                    margin: 8px;
                }
                .p-top{
                    text-align: left;
                }
                ul{
                    margin: 0px;
                }
                li{
                    list-style: none;
                }
                form{
                    background-color: lightgrey;
                }
                form p{
                    display: flex;
                    justify-content: space-around;
                }
                .ipt{
                    border: none;
                    border-radius:5px;
                }
                .btn{
                    padding:4px 8px;
                    background-image: linear-gradient(to left, grey, #1d73b3);
                    color:white;
                    text-decoration:none;
                    border-radius:5px;
                }
                .btn:hover{
                    background-image: linear-gradient(to right, grey, #1d73b3);
                }
                .footer{
                    color: white;
                    text-align: center;
                    padding: 2px;
                    font-size: 0.8rem;
                    background-image: linear-gradient(to right, grey, #1d73b3);
                    position: fixed;
                    top: 98%;
                    left: 0;
                    width: 100%;
                }
    
            </style>
            </html>