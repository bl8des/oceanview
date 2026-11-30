import './MainBlock.css'

export default function MainBlock() {
    function main_text() {
        return(
            <p>
                Сайт представляет собой веб-сервис
                для просмотра информации о загрязнениях озёр.
            </p>
        )
    }

    return(
        <>
            <table className='table-main'>
                <tbody>
                <tr className='tr-main'>
                    <td className="td-header">
                        <a>О сайте</a>
                        <div className="div-line" />
                        {main_text()}
                    </td>
                    <td className='td-main'>
                        <a>Данные <br></br></a>
                        <a>Данные</a>
                                                <a>Данные <br></br></a>
                        <a>Данные</a>                        <a>Данные <br></br></a>
                        <a>Данные</a>                        <a>Данные <br></br></a>
                        <a>Данные</a>                        <a>Данные <br></br></a>
                        <a>Данные</a>
                    </td>    
                </tr>
                <tr className='tr-main'>
                    <td className="td-header">
                        <a>Текущие добавленные озёра</a>
                        <div className="div-line" />
                    </td>
                    <td className='td-main'>
                        Данные 4
                    </td>
                </tr>
                </tbody>
            </table>
        </>
    )
}