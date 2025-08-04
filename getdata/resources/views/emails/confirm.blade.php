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
                @if(!isset($error))
                    <div class="content">
                        <label class="lb-top">Congratulations!</label>
                        <label>Your Getdata user profile is active!</label>
                        <p>
                            DETAILS :
                            <ul>
                                <li>
                                    <b>USER:</b> {{$email}}
                                </li>
                                <li>
                                    <B>PROJECT:</B>  {{$project}}
                                </li>
                            </ul>
                        </p>
                        <label>
                            <a href="http://localhost:5173" class="btn">
                                Log in Getdata
                            </a>
                        </label>   
                        
                    </div>
                @endif

                @if(isset($error))
                    <div class="content">
                        <label class="lb-top">Error Updating Status</label>
                        <label>Please report the error to the system administrator </label>
                        
                        <label class="lb-sub-top">
                            <form method="post" action="/error-confirm" >
                                @csrf
                                <textarea disabled>
                                    {{$error}}
                                </textarea>
                                <input type='hidden' name='name' value={{$name}} />
                                <input type='hidden' name='error' value={{$error}} />
                                <input type='hidden' name='email' value={{$email}} />
                                <input type='hidden' name='project' value={{$project}} />
                                <input type="submit" value="REPORT ERROR" class="btn"/>
                            </form>
                        </label>   
                        <label class="lb-txt">Please allow up to two business days 
                            for our technical department to review your report and get 
                            back to you via email. If your request is urgent, feel free 
                            to contact us directly using the phone number or email address listed below
                            <hr>
                        </label>
                        <p>
                            CONTACTS:
                            <ul>
                                <li>
                                    <b>CEL:</b> XX XXX XXXX
                                </li>
                                <li>
                                    <B>EMAIL:</B>  email@email.com
                                </li>
                            </ul>
                        </p>
                    </div>
                @endif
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
                    font-size: 1.2rem;
                    margin-bottom: 20px;
                }
                label.lb-top{
                    color: white;
                    background-image: linear-gradient(to right, grey, #1d73b3);
                }
                label.lb-txt{
                    font-size: 1rem;
                    text-align: justify;
                }
                .content p{
                    margin: 8px;
                }
                .p-top{
                    text-align: left;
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
                ul{
                    margin: 0px;
                }
                li{
                    list-style: none;
                }
                textarea{
                    width: 100%;
                    height: 200px;
                    margin-bottom: 20px;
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