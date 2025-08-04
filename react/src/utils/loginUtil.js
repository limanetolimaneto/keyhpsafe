import axios from 'axios';

export async function loginUtil(emailPass,{login, setToken}){
    try {
        const response = await axios.post('http://getdata.local/api/login', emailPass
            ,{
            headers: { "Content-Type": "application/json",
            }
        }
        );
        // console.log(response.data)
        login(response.data.content.user)
        setToken(response.data.content.token)
        return response.status;
    } catch (error) {
        if (error.response) {
            return error.response.status;
        } else if (error.request) {
            // A requisição foi feita, mas não houve resposta do servidor
            console.log('Sem resposta do servidor');
            return null;
        } else {
            // Outro tipo de erro
            console.log('Erro ao fazer requisição:', error.message);
            return null;
        }
    }
}

