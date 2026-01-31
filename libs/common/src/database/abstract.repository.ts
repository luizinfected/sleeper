import { Types, Model, UpdateQuery, QueryFilter } from 'mongoose';
import { AbstractDocument } from './abstract.schema';
import { Logger, NotFoundException } from '@nestjs/common';

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
    protected abstract readonly logger: Logger;
    protected constructor(protected readonly model: Model<TDocument>) {}

    async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
        const createdDocument = new this.model({
            ...document,
            _id: new Types.ObjectId(),
        });
        return (await createdDocument.save()).toJSON() as unknown as TDocument;
    }

    async findOne(
        filterQuery: QueryFilter<TDocument>,
    ): Promise<TDocument | null> {
        const document = await this.model
            .findOne(filterQuery)
            .lean<TDocument>(true)
            .exec();

        if (!document) {
            this.logger.warn(
                `Document not found with filter: ${JSON.stringify(filterQuery)}`,
            );
        }

        return document as unknown as TDocument;
    }

    async findAll(filterQuery?: QueryFilter<TDocument>): Promise<TDocument[]> {
        return (await this.model
            .find(filterQuery)
            .lean<TDocument[]>(true)
            .exec()) as unknown as Promise<TDocument[]>;
    }

    async findOneAndDelete(filterQuery: QueryFilter<TDocument>): Promise<void> {
        await this.model
            .findOneAndDelete(filterQuery)
            .lean<TDocument>(true)
            .exec();
    }

    async findOneAndUpdate(
        filterQuery: QueryFilter<TDocument>,
        update: UpdateQuery<TDocument>,
    ): Promise<TDocument | null> {
        const document = await this.model
            .findOneAndUpdate(filterQuery, update, { new: true })
            .lean<TDocument>(true)
            .exec();

        if (!document) {
            this.logger.warn(
                `Document not found with filter: ${JSON.stringify(filterQuery)}`,
            );
            throw new NotFoundException('Document not found');
        }

        return document as unknown as TDocument;
    }
}
