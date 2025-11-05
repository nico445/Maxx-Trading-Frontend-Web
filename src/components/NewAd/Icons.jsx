import Icon from '@ant-design/icons';

const ListIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="11" height="12" viewBox="0 0 11 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.50033 2.00008H10.167M4.50033 6.00008H10.167M4.50033 10.0001H10.167M2.33366 2.00008C2.33366 2.18418 2.18442 2.33341 2.00033 2.33341C1.81623 2.33341 1.66699 2.18418 1.66699 2.00008C1.66699 1.81599 1.81623 1.66675 2.00033 1.66675C2.18442 1.66675 2.33366 1.81599 2.33366 2.00008ZM2.33366 6.00008C2.33366 6.18418 2.18442 6.33341 2.00033 6.33341C1.81623 6.33341 1.66699 6.18418 1.66699 6.00008C1.66699 5.81599 1.81623 5.66675 2.00033 5.66675C2.18442 5.66675 2.33366 5.81599 2.33366 6.00008ZM2.33366 10.0001C2.33366 10.1842 2.18442 10.3334 2.00033 10.3334C1.81623 10.3334 1.66699 10.1842 1.66699 10.0001C1.66699 9.81599 1.81623 9.66675 2.00033 9.66675C2.18442 9.66675 2.33366 9.81599 2.33366 10.0001Z" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const BoldIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.5 3.16675H8.33333C9.71404 3.16675 10.8333 4.28604 10.8333 5.66675C10.8333 7.04746 9.71404 8.16675 8.33333 8.16675H4.5V3.16675Z" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4.5 8.16675H9.16667C10.4553 8.16675 11.5 9.21142 11.5 10.5001C11.5 11.7887 10.4553 12.8334 9.16667 12.8334H4.5V8.16675Z" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const ItalicIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.33366 1.16675H3.83366M5.33366 1.16675H6.83366M5.33366 1.16675L2.66699 10.8334M2.66699 10.8334H1.16699M2.66699 10.8334H4.16699" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const AlignLeftIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1.16699 0.833252H7.50033M1.16699 9.16659H7.50033M1.16699 4.99992H10.8337" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const AlignCenterIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.16699 0.833252H8.83366M3.16699 9.16659H8.83366M1.16699 4.99992H10.8337" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const AlignRightIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.50033 0.833252H10.8337M4.50033 9.16659H10.8337M1.16699 4.99992H10.8337" stroke="#040D0A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }} {...props} />;
};

const CalendarIcon = (props) => {
    return <Icon component={() => {
        return (
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M22 7V3H19V0H16V3H6V0H3V3H0V7H22ZM22 22H0V9H22V22ZM7 13H4V16H7V13Z" fill="#2C2C2C" />
            </svg>
        )
    }} {...props} />;
}


export { ListIcon, BoldIcon, ItalicIcon, AlignLeftIcon, AlignCenterIcon, AlignRightIcon, CalendarIcon };
