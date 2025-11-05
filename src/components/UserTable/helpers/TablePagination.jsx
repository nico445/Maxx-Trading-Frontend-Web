import { Button } from 'antd';
import { DoubleLeftOutlined, LeftOutlined, RightOutlined, DoubleRightOutlined } from '@ant-design/icons';
import './TablePagination.css';

// eslint-disable-next-line react/prop-types
const TablePagination = ({ current, totalPages, onPageChange }) => {
    const handlePageClick = (page) => {
        if (page >= 1 && page <= totalPages) {
            onPageChange(page);
        }
    };

    const renderPages = () => {
        const pages = [];
        let startPage = Math.max(1, current - 2);
        let endPage = Math.min(totalPages, current + 2);

        if (startPage > 1) pages.push(<span key='start-ellipsis' className='TablePage__ellipsis'>...</span>);

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <Button
                    key={i}
                    type='text'
                    size='small'
                    className={`TablePage__btns ${i === current ? 'active' : ''}`}
                    onClick={() => handlePageClick(i)}
                >
                    {i}
                </Button>
            );
        }

        if (endPage < totalPages) pages.push(<span key='end-ellipsis' className='TablePage__ellipsis'>...</span>);

        return pages;
    };

    return (
        <div className='TablePage__main-container'>
            <Button
                type='text'
                size='small'
                className='TablePage__btns-icon'
                onClick={() => handlePageClick(1)}
                icon={<DoubleLeftOutlined style={{ fontSize: '10px' }} />}
            />
            <Button
                type='text'
                size='small'
                className='TablePage__btns-icon'
                onClick={() => handlePageClick(current - 1)}
                icon={<LeftOutlined style={{ fontSize: '10px' }} />}
            />
            {renderPages()}
            <Button
                type='text'
                size='small'
                className='TablePage__btns-icon'
                onClick={() => handlePageClick(current + 1)}
                icon={<RightOutlined style={{ fontSize: '10px' }} />}
            />
            <Button
                type='text'
                size='small'
                className='TablePage__btns-icon'
                onClick={() => handlePageClick(totalPages)}
                icon={<DoubleRightOutlined style={{ fontSize: '10px' }} />}
            />
        </div>
    );
};

export default TablePagination;