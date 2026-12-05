export default function AddMenuMobile() {
    const handleClick = () => {
        const add_menu = document.querySelector('.additional-menu');
        const app_header = document.querySelector('.App-header');
        const mobile_menu = document.querySelector('.additional-menu-mobile');

        if (add_menu) {
            add_menu.classList.toggle('active');
        }
        if (app_header) {
            app_header.classList.toggle('active');
        }
        if (mobile_menu) {
            mobile_menu.classList.remove('active');
        }
    };

    return (
        <div className="additional-menu-mobile">
            <div className="menu-item item-course hoverd" onClick={handleClick}>
                <div className="title">Курси</div>
            </div>
            <div className="menu-item hoverd">
                <div className="title">Тренінги</div>
            </div>
            <div className="menu-item hoverd">
                <div className="title">Аналітичний центр</div>
            </div>
        </div>
    );
}
